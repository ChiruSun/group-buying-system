import { describe, expect, it } from 'vitest'
import { assertQuantity, effectiveQuantity, orderAmount, remainingQuantity, sameVariant } from '../../src/services/orderRules'

const order = (overrides = {}) => ({
  productId: 'p1', campaignId: 'c1', campaignVariantId: 'v1',
  quantity: 5, cancelledQuantity: 2, unitPrice: 120,
  ...overrides,
})

describe('order rules', () => {
  it('calculates effective quantity and amount from the transaction snapshot', () => {
    expect(effectiveQuantity(order())).toBe(3)
    expect(orderAmount(order())).toBe(360)
  })

  it('matches orders only within the same product, campaign, and variant', () => {
    expect(sameVariant(order(), 'p1', 'c1', 'v1')).toBe(true)
    expect(sameVariant(order(), 'p1', 'c2', 'v1')).toBe(false)
  })

  it('calculates remaining capacity using effective quantities', () => {
    const orders = [order(), order({ productId: 'p2', quantity: 8, cancelledQuantity: 0 })]
    expect(remainingQuantity(orders, 'p1', 'c1', { id: 'v1', quantityLimit: 10 })).toBe(7)
  })

  it('allows reductions and additions within remaining capacity', () => {
    expect(() => assertQuantity(2, 3, 4)).not.toThrow()
    expect(() => assertQuantity(7, 3, 4)).not.toThrow()
  })

  it('rejects non-integer, negative, and over-capacity quantities', () => {
    expect(() => assertQuantity(-1, 3, 4)).toThrow()
    expect(() => assertQuantity(1.5, 3, 4)).toThrow()
    expect(() => assertQuantity(8, 3, 4)).toThrow()
  })

  it('does not release capacity when a completed order remains effective', () => {
    const completed = order({ quantity: 4, cancelledQuantity: 0, status: 'completed' })
    expect(remainingQuantity([completed], 'p1', 'c1', { id: 'v1', quantityLimit: 10 })).toBe(6)
  })
})
