import http from './http'
import { getProducts, getProduct } from './productService'

export function getCampaignStatus(campaign, now = Date.now()) {
  return campaign.status === 'open' && Date.parse(campaign.deadline) <= now
    ? 'closed' : campaign.status
}

export async function getCampaigns() {
  const products = await getProducts()
  return products.flatMap(product => product.campaigns.map(campaign => ({
    ...campaign, productId: product.id,
  })))
}

export async function getCampaign(productId, campaignId) {
  const product = await getProduct(productId)
  const campaign = product.campaigns.find(item => item.id === campaignId)
  if (!campaign) throw new Error('找不到團購活動')
  return campaign
}

async function saveCampaigns(product, campaigns) {
  const { data } = await http.put(`/products/${product.id}`, {
    ...product, campaigns, updatedAt: new Date().toISOString(),
  })
  return data
}

function draftFields(product, input, current) {
  const name = input.name.trim()
  const deadline = Date.parse(input.deadline)
  const expected = input.expectedArrivalAt ? Date.parse(input.expectedArrivalAt) : null
  if (!name || !Number.isFinite(deadline) || deadline <= Date.now()) {
    throw new Error('請填寫名稱及未來的截單時間')
  }
  if (expected !== null && (!Number.isFinite(expected) || expected < deadline)) {
    throw new Error('預計到貨時間不得早於截單時間')
  }
  if (!input.variants.length || new Set(input.variants.map(v => v.productVariantId)).size !== input.variants.length) {
    throw new Error('至少選擇一個不重複的規格')
  }
  const variants = input.variants.map(v => {
    const source = product.variants.find(item => item.id === v.productVariantId && item.isActive)
    if (!source || !Number.isSafeInteger(v.unitPrice) || v.unitPrice < 0 ||
        !Number.isSafeInteger(v.quantityLimit) || v.quantityLimit <= 0) {
      throw new Error('請確認規格啟用、價格及限量為有效整數')
    }
    const previous = current?.variants.find(item => item.productVariantId === source.id)
    return {
      id: previous?.id ?? crypto.randomUUID(), productVariantId: source.id,
      variantName: source.name, unitPrice: v.unitPrice, quantityLimit: v.quantityLimit,
      arrivedQuantity: 0, arrivalStatus: 'pending', readyAt: null,
      pickupDeadline: null, arrivals: [],
    }
  })
  return { name, productName: product.name, deadline: new Date(deadline).toISOString(),
    expectedArrivalAt: expected === null ? null : new Date(expected).toISOString(), variants }
}

export async function createCampaign(productId, input) {
  const product = await getProduct(productId)
  if (!product.isActive) throw new Error('停用商品不可建立團購')
  const campaign = {
    id: crypto.randomUUID(), status: 'draft', openedAt: null, closedAt: null,
    supplierOrderedAt: null, archivedAt: null, ...draftFields(product, input),
  }
  await saveCampaigns(product, [...product.campaigns, campaign])
  return campaign
}

export async function updateCampaign(productId, campaignId, input) {
  const product = await getProduct(productId)
  const current = product.campaigns.find(c => c.id === campaignId)
  if (!current || current.status !== 'draft') throw new Error('僅草稿可編輯')
  if (!product.isActive) throw new Error('停用商品不可編輯團購草稿')
  const next = { ...current, ...draftFields(product, input, current) }
  await saveCampaigns(product, product.campaigns.map(c => c.id === campaignId ? next : c))
  return next
}

export async function changeCampaignStatus(productId, campaignId, action) {
  const product = await getProduct(productId)
  const current = product.campaigns.find(c => c.id === campaignId)
  if (!current) throw new Error('找不到團購活動')
  const now = new Date().toISOString()
  let next
  if (action === 'open' && current.status === 'draft') {
    if (!product.isActive) throw new Error('停用商品不可開團')
    draftFields(product, current, current)
    next = { ...current, status: 'open', openedAt: now }
  } else if (action === 'close' && current.status === 'open') {
    next = { ...current, status: 'closed', closedAt: getCampaignStatus(current) === 'closed' ? current.deadline : now }
  } else if (action === 'order' && getCampaignStatus(current) === 'closed') {
    next = { ...current, status: 'awaiting_arrival', closedAt: current.closedAt ?? current.deadline, supplierOrderedAt: now }
  } else if (action === 'cancel' && current.status === 'draft') {
    next = { ...current, status: 'cancelled' }
  } else {
    throw new Error('不允許此狀態轉換')
  }
  await saveCampaigns(product, product.campaigns.map(c => c.id === campaignId ? next : c))
  return next
}
