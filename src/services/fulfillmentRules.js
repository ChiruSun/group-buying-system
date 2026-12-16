import { effectiveQuantity, orderAmount } from './orderRules'

export function variantEffectiveQuantity(orders, productId, campaignId, variantId) {
  return orders
    .filter(order => order.productId === productId && order.campaignId === campaignId && order.campaignVariantId === variantId)
    .reduce((sum, order) => sum + effectiveQuantity(order), 0)
}

export function canOpenPickup(variant, orders, productId, campaignId) {
  const needed = variantEffectiveQuantity(orders, productId, campaignId, variant.id)
  return needed > 0 && Number.isSafeInteger(variant.arrivedQuantity) && variant.arrivedQuantity >= needed && variant.arrivalStatus !== 'ready'
}

export function isOrderReadyForPickup(order, campaigns) {
  if (effectiveQuantity(order) <= 0 || order.status !== 'active' || order.pickup || order.payment) return false
  const campaign = campaigns.find(item => item.productId === order.productId && item.id === order.campaignId)
  if (campaign?.status !== 'fulfilling') return false
  const variant = campaign?.variants.find(item => item.id === order.campaignVariantId)
  return variant?.arrivalStatus === 'ready'
}

export function memberPickupSummary(orders, campaigns, now = Date.now()) {
  const pending = orders.filter(order => isOrderReadyForPickup(order, campaigns))
  return {
    orders: pending,
    quantity: pending.reduce((sum, order) => sum + effectiveQuantity(order), 0),
    amount: pending.reduce((sum, order) => sum + orderAmount(order), 0),
    overdue: pending.some(order => {
      const campaign = campaigns.find(item => item.productId === order.productId && item.id === order.campaignId)
      const variant = campaign?.variants.find(item => item.id === order.campaignVariantId)
      return variant?.pickupDeadline && Date.parse(variant.pickupDeadline) < now
    }),
  }
}

export function prepareSettlement(orders, campaigns, orderIds, memberId) {
  if (!Array.isArray(orderIds) || !orderIds.length || new Set(orderIds).size !== orderIds.length) {
    throw new Error('請選擇未結算的訂單')
  }
  const selected = orderIds.map(id => orders.find(order => order.id === id))
  if (selected.some(order => !order || order.memberId !== memberId || !isOrderReadyForPickup(order, campaigns))) {
    throw new Error('訂單不屬於同一會員、尚未開放取貨或已結算')
  }
  return {
    orders: selected,
    amount: selected.reduce((sum, order) => sum + orderAmount(order), 0),
  }
}

export function isOverduePickup(order, campaign, now = Date.now()) {
  if (!isOrderReadyForPickup(order, [campaign])) return false
  const variant = campaign.variants.find(item => item.id === order.campaignVariantId)
  return Boolean(variant?.pickupDeadline && Date.parse(variant.pickupDeadline) < now)
}
