import { describe, expect, it } from 'vitest'
import {
  canOpenPickup,
  isOrderReadyForPickup,
  memberPickupSummary,
  prepareSettlement,
} from '../../src/services/fulfillmentRules'

const order = (overrides = {}) => ({
  id: 'o1', memberId: 'm1', productId: 'p1', campaignId: 'c1', campaignVariantId: 'v1',
  quantity: 3, cancelledQuantity: 0, unitPrice: 100, status: 'active', pickup: null, payment: null,
  ...overrides,
})
const campaign = (overrides = {}) => ({
  id: 'c1', productId: 'p1', status: 'fulfilling',
  variants: [{ id: 'v1', arrivedQuantity: 3, arrivalStatus: 'ready', pickupDeadline: '2099-01-01T00:00:00.000Z' }],
  ...overrides,
})

describe('fulfillment rules', () => {
  it('blocks pickup until received quantity covers all active orders', () => {
    expect(canOpenPickup({ id: 'v1', arrivedQuantity: 2 }, [order()], 'p1', 'c1')).toBe(false)
    expect(canOpenPickup({ id: 'v1', arrivedQuantity: 3 }, [order()], 'p1', 'c1')).toBe(true)
  })

  it('counts effective quantities after cancellations', () => {
    expect(canOpenPickup({ id: 'v1', arrivedQuantity: 2 }, [order({ cancelledQuantity: 1 })], 'p1', 'c1')).toBe(true)
  })

  it('only treats active ready orders as pickup eligible', () => {
    expect(isOrderReadyForPickup(order(), [campaign()])).toBe(true)
    expect(isOrderReadyForPickup(order({ status: 'completed' }), [campaign()])).toBe(false)
    expect(isOrderReadyForPickup(order({ pickup: { id: 'x' } }), [campaign()])).toBe(false)
    expect(isOrderReadyForPickup(order(), [campaign({ variants: [{ id: 'v1', arrivalStatus: 'partial' }] })])).toBe(false)
  })

  it('summarizes pending pickup count, amount, and overdue state', () => {
    const result = memberPickupSummary([order()], [campaign({ variants: [{ id: 'v1', arrivalStatus: 'ready', pickupDeadline: '2020-01-01T00:00:00.000Z' }] })], Date.parse('2021-01-01'))
    expect(result).toMatchObject({ quantity: 3, amount: 300, overdue: true })
  })

  it('prepares a combined total for same-member eligible orders', () => {
    expect(prepareSettlement([order(), order({ id: 'o2', quantity: 2 })], [campaign()], ['o1', 'o2'], 'm1').amount).toBe(500)
  })

  it('rejects duplicate, mixed-member, and ineligible settlement selections', () => {
    expect(() => prepareSettlement([order()], [campaign()], ['o1', 'o1'], 'm1')).toThrow()
    expect(() => prepareSettlement([order({ memberId: 'm2' })], [campaign()], ['o1'], 'm1')).toThrow()
    expect(() => prepareSettlement([order({ status: 'completed' })], [campaign()], ['o1'], 'm1')).toThrow()
  })
})
