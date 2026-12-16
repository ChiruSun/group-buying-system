import http from './http'
import { getProduct, getProducts } from './productService'
import { getOrders, updateOrder } from './orderService'
import { getSession } from './authService'
import { canOpenPickup, prepareSettlement } from './fulfillmentRules'
import { effectiveQuantity } from './orderRules'

function adminActor() {
  const user = getSession()
  if (!user || user.role !== 'admin') throw new Error('沒有操作權限')
  return user
}

async function saveCampaigns(product, campaigns) {
  const { data } = await http.put(`/products/${product.id}`, {
    ...product,
    campaigns,
    updatedAt: new Date().toISOString(),
  })
  return data
}

async function findCampaign(productId, campaignId) {
  const product = await getProduct(productId)
  const campaign = product.campaigns.find(item => item.id === campaignId)
  if (!campaign) throw new Error('找不到團購活動')
  return { product, campaign }
}

export async function recordArrival(productId, campaignId, variantId, quantity, note = '') {
  const actor = adminActor()
  if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error('到貨數量須為正整數')
  const { product, campaign } = await findCampaign(productId, campaignId)
  if (!['awaiting_arrival', 'fulfilling'].includes(campaign.status)) throw new Error('目前活動狀態不可登記到貨')
  const variant = campaign.variants.find(item => item.id === variantId)
  if (!variant || variant.arrivalStatus === 'cancelled') throw new Error('找不到可登記的規格')
  const arrivedQuantity = variant.arrivedQuantity ?? 0
  if (!Number.isSafeInteger(arrivedQuantity) || arrivedQuantity < 0 || !Array.isArray(variant.arrivals ?? [])) {
    throw new Error('到貨資料格式錯誤')
  }
  const now = new Date().toISOString()
  const updatedVariant = {
    ...variant,
    arrivedQuantity: arrivedQuantity + quantity,
    arrivalStatus: variant.arrivalStatus === 'ready' ? 'ready' : 'partial',
    arrivals: [...(variant.arrivals || []), { quantity, note: note.trim(), actorId: actor.id, receivedAt: now }],
  }
  const nextCampaign = { ...campaign, variants: campaign.variants.map(item => item.id === variantId ? updatedVariant : item) }
  await saveCampaigns(product, product.campaigns.map(item => item.id === campaignId ? nextCampaign : item))
  return updatedVariant
}

export async function openPickup(productId, campaignId, variantId, pickupDeadline) {
  adminActor()
  const deadline = Date.parse(pickupDeadline)
  if (!Number.isFinite(deadline) || deadline <= Date.now()) throw new Error('請設定未來的取貨截止時間')
  const [{ product, campaign }, orders] = await Promise.all([findCampaign(productId, campaignId), getOrders()])
  if (!['awaiting_arrival', 'fulfilling'].includes(campaign.status)) throw new Error('目前活動狀態不可開放取貨')
  const variant = campaign.variants.find(item => item.id === variantId)
  if (!variant || !canOpenPickup(variant, orders, productId, campaignId)) throw new Error('到貨數量不足，尚不可開放取貨')
  const now = new Date().toISOString()
  const updatedVariant = { ...variant, arrivalStatus: 'ready', readyAt: now, pickupDeadline: new Date(deadline).toISOString() }
  const nextCampaign = { ...campaign, status: 'fulfilling', variants: campaign.variants.map(item => item.id === variantId ? updatedVariant : item) }
  await saveCampaigns(product, product.campaigns.map(item => item.id === campaignId ? nextCampaign : item))
  return updatedVariant
}

export async function cancelShortageQuantity(orderId, nextQuantity, reason) {
  adminActor()
  const note = String(reason || '').trim()
  if (!note) throw new Error('請填寫缺貨處理原因')
  const orders = await getOrders()
  const order = orders.find(item => item.id === orderId)
  if (!order) throw new Error('找不到訂單')
  const { campaign } = await findCampaign(order.productId, order.campaignId)
  const variant = campaign.variants.find(item => item.id === order.campaignVariantId)
  if (!['awaiting_arrival', 'fulfilling'].includes(campaign.status) || variant?.arrivalStatus === 'ready') {
    throw new Error('此訂單目前不可按缺貨調整')
  }
  if (!Number.isSafeInteger(nextQuantity) || nextQuantity < 0 || nextQuantity >= effectiveQuantity(order)) {
    throw new Error('缺貨調整數量必須小於目前有效數量')
  }
  return updateOrder(orderId, nextQuantity, `供應商缺貨：${note}`, true)
}

export async function listPickupOrders() {
  adminActor()
  const [orders, products] = await Promise.all([getOrders(), getProducts()])
  const campaigns = products.flatMap(product => product.campaigns.map(campaign => ({ ...campaign, productId: product.id })))
  return { orders, campaigns }
}

let settling = false
export async function completePickup(orderIds, memberId, paymentMethod) {
  const actor = adminActor()
  if (!['cash', 'bank_transfer', 'other'].includes(paymentMethod)) throw new Error('請選擇付款方式')
  if (settling) throw new Error('結帳處理中，請稍後再試')
  settling = true
  try {
    const [orders, products] = await Promise.all([getOrders(), getProducts()])
    const campaigns = products.flatMap(product => product.campaigns.map(campaign => ({ ...campaign, productId: product.id })))
    const settlement = prepareSettlement(orders, campaigns, orderIds, memberId)
    const completedAt = new Date().toISOString()
    const pickupId = crypto.randomUUID()
    const receipt = {
      id: pickupId,
      memberId,
      orderIds: settlement.orders.map(order => order.id),
      amount: settlement.amount,
      completedAt,
      completedBy: actor.id,
    }
    const payment = { pickupId, status: 'paid', amount: settlement.amount, method: paymentMethod, paidAt: completedAt, confirmedBy: actor.id }
    for (const order of settlement.orders) {
      await http.put(`/orders/${order.id}`, {
        ...order,
        status: 'completed',
        pickup: receipt,
        payment,
        updatedAt: completedAt,
      })
    }
    await completeCampaignsIfDone(campaigns, settlement.orders.map(order => order.campaignId))
    return receipt
  } finally {
    settling = false
  }
}

async function completeCampaignsIfDone(campaigns, campaignIds) {
  const [orders, products] = await Promise.all([getOrders(), getProducts()])
  const ids = new Set(campaignIds)
  for (const product of products) {
    const doneCampaignIds = new Set(campaigns
      .filter(campaign => ids.has(campaign.id) && campaign.productId === product.id)
      .filter(campaign => orders
        .filter(order => order.campaignId === campaign.id && order.productId === product.id)
        .every(order => order.status === 'completed' || order.status === 'cancelled'))
      .map(campaign => campaign.id))
    if (!doneCampaignIds.size) continue
    const archivedAt = new Date().toISOString()
    const nextCampaigns = product.campaigns.map(campaign => doneCampaignIds.has(campaign.id)
      ? { ...campaign, status: 'completed', archivedAt }
      : campaign)
    await saveCampaigns(product, nextCampaigns)
  }
}

export const paymentMethods = [
  { value: 'cash', label: '現金' },
  { value: 'bank_transfer', label: '銀行轉帳' },
  { value: 'other', label: '其他' },
]
