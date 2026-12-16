export const effectiveQuantity = order => order.quantity - order.cancelledQuantity
export const orderAmount = order => effectiveQuantity(order) * order.unitPrice
export const sameVariant = (order, productId, campaignId, variantId) => order.productId === productId && order.campaignId === campaignId && order.campaignVariantId === variantId
export function remainingQuantity(orders, productId, campaignId, variant) {
  return variant.quantityLimit - orders.filter(o => sameVariant(o, productId, campaignId, variant.id)).reduce((sum, o) => sum + effectiveQuantity(o), 0)
}
export function assertQuantity(next, current, remaining) {
  if (!Number.isSafeInteger(next) || next < 0) throw new Error('數量須為非負整數')
  if (next > current && next - current > remaining) throw new Error('超過剩餘額度')
}
