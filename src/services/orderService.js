import http from './http'
import { getProduct, getProducts } from './productService'
import { getCampaignStatus } from './campaignService'
import { getSession } from './authService'
import { effectiveQuantity, remainingQuantity, sameVariant, assertQuantity } from './orderRules'
export { effectiveQuantity, orderAmount, remainingQuantity } from './orderRules'
function actor(admin = false) {
  const user = getSession()
  if (!user || (admin && user.role !== 'admin')) throw new Error('沒有操作權限')
  return user
}
async function readOrders() {
  const { data } = await http.get('/orders')
  if (!Array.isArray(data)) throw new Error('訂單資料格式錯誤')
  return data
}
export async function getOrders() { actor(true); return readOrders() }
export async function getMemberOrders() { const user = actor(); return (await readOrders()).filter(o => o.memberId === user.id) }
export async function getStorefront() {
  actor()
  const [products, orders] = await Promise.all([getProducts(), readOrders()])
  return products.filter(p => p.isActive).flatMap(p => p.campaigns.filter(c => getCampaignStatus(c) === 'open').map(c => ({ ...c, productId: p.id, imageUrl: p.imageUrl, description: p.description, variants: c.variants.map(v => ({ ...v, remaining: Math.max(0, remainingQuantity(orders, p.id, c.id, v)) })) })))
}
let writing = false
async function exclusive(fn) {
  if (writing) throw new Error('訂單處理中，請稍後再試')
  writing = true
  try { return await fn() } finally { writing = false }
}
async function context(productId, campaignId, variantId) {
  const [product, orders] = await Promise.all([getProduct(productId), readOrders()])
  const campaign = product.campaigns.find(c => c.id === campaignId)
  const variant = campaign?.variants.find(v => v.id === variantId)
  if (!variant) throw new Error('找不到團購規格')
  return { product, campaign, variant, orders }
}
async function save(user, ctx, order, next, reason) {
  const { product, campaign, variant, orders } = ctx
  const before = order ? effectiveQuantity(order) : 0
  assertQuantity(next, before, remainingQuantity(orders, product.id, campaign.id, variant))
  if (next === before) throw new Error('數量未變更')
  if (order?.status === 'completed' || order?.pickup || order?.payment) throw new Error('不可修改已履約訂單')
  const now = new Date().toISOString()
  const base = order ?? { memberId: user.id, productId: product.id, campaignId: campaign.id, campaignVariantId: variant.id, productName: campaign.productName, variantName: variant.variantName, initialQuantity: next, quantity: 0, cancelledQuantity: 0, unitPrice: variant.unitPrice, createdAt: now, adjustments: [], pickup: null, payment: null }
  const payload = { ...base, quantity: base.quantity + Math.max(0, next - before), cancelledQuantity: base.cancelledQuantity + Math.max(0, before - next), status: next ? 'active' : 'cancelled', updatedAt: now, cancelledAt: next ? null : now, cancelReason: next ? null : reason, adjustments: [...base.adjustments, { actorId: user.id, before, after: next, reason, createdAt: now }] }
  const { data } = order ? await http.put(`/orders/${order.id}`, payload) : await http.post('/orders', payload)
  return data
}
export function createOrder(productId, campaignId, variantId, amount) {
  return exclusive(async () => {
    const user = actor()
    if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('請輸入正整數')
    const ctx = await context(productId, campaignId, variantId)
    if (!ctx.product.isActive || getCampaignStatus(ctx.campaign) !== 'open') throw new Error('活動已停止訂購')
    const matches = ctx.orders.filter(o => o.memberId === user.id && sameVariant(o, productId, campaignId, variantId))
    if (matches.length > 1) throw new Error('重複訂單資料，請管理者處理')
    const order = matches[0]
    return save(user, ctx, order, (order ? effectiveQuantity(order) : 0) + amount, '會員訂購')
  })
}
export function updateOrder(orderId, next, reason = '', admin = false) {
  return exclusive(async () => {
    const user = actor(admin)
    const all = await readOrders()
    const old = all.find(o => o.id === orderId)
    if (!old || (!admin && old.memberId !== user.id)) throw new Error('找不到可操作訂單')
    const ctx = await context(old.productId, old.campaignId, old.campaignVariantId)
    const order = ctx.orders.find(o => o.id === orderId)
    if (!order || (!admin && order.memberId !== user.id)) throw new Error('訂單不存在或沒有權限')
    const status = getCampaignStatus(ctx.campaign)
    if (!admin && status !== 'open') throw new Error('已截單，無法修改')
    if (admin && !['open', 'closed', 'awaiting_arrival', 'fulfilling'].includes(status)) throw new Error('目前狀態不可調整')
    if (admin && !reason.trim()) throw new Error('請填寫異動原因')
    if (next > effectiveQuantity(order) && (!ctx.product.isActive || ['awaiting_arrival', 'fulfilling'].includes(status))) throw new Error('不可增加數量')
    return save(user, ctx, order, next, admin ? reason.trim() : (next === 0 ? '會員取消' : '會員修改'))
  })
}
export const cancelOrder = id => updateOrder(id, 0)
