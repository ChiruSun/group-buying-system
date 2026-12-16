import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const api = vi.hoisted(() => ({ products: [], orders: [] }))

vi.mock('../../src/services/http', () => ({
  default: {
    get: vi.fn(async path => {
      if (path === '/products') return { data: structuredClone(api.products) }
      if (path.startsWith('/products/')) {
        const product = api.products.find(item => item.id === path.slice('/products/'.length))
        if (!product) throw new Error('product not found')
        return { data: structuredClone(product) }
      }
      if (path === '/orders') return { data: structuredClone(api.orders) }
      throw new Error(`unexpected GET ${path}`)
    }),
    post: vi.fn(async (path, payload) => {
      if (path !== '/orders') throw new Error(`unexpected POST ${path}`)
      const data = { ...structuredClone(payload), id: 'order-001' }
      api.orders.push(data)
      return { data: structuredClone(data) }
    }),
    put: vi.fn(async (path, payload) => {
      const target = path.startsWith('/orders/')
        ? api.orders
        : path.startsWith('/products/') ? api.products : null
      const id = path.split('/').at(-1)
      const index = target?.findIndex(item => item.id === id) ?? -1
      if (!target || index < 0) throw new Error(`not found: ${path}`)
      target[index] = structuredClone(payload)
      return { data: structuredClone(target[index]) }
    }),
  },
}))

import { createOrder, getMemberOrders } from '../../src/services/orderService'
import { cancelShortageQuantity, completePickup, openPickup, recordArrival } from '../../src/services/fulfillmentService'
import { effectiveQuantity } from '../../src/services/orderRules'
import { changeCampaignStatus } from '../../src/services/campaignService'

function loginAs(memberId) {
  localStorage.setItem('group-buying:session', memberId)
}

describe('end-to-end commerce workflow', () => {
  beforeEach(() => {
    api.products = [{
      id: 'product-001', name: '測試水餃', isActive: true, variants: [], updatedAt: null,
      campaigns: [{
        id: 'campaign-001', productName: '測試水餃', name: '測試團', status: 'open',
        deadline: '2099-01-01T00:00:00.000Z', variants: [{
          id: 'campaign-variant-001', variantName: '高麗菜', unitPrice: 150,
          quantityLimit: 5, arrivedQuantity: 0, arrivalStatus: 'pending', arrivals: [],
          readyAt: null, pickupDeadline: null,
        }],
      }],
    }]
    api.orders = []
    const storage = new Map()
    vi.stubGlobal('localStorage', {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key),
      clear: () => storage.clear(),
    })
  })

  afterEach(() => vi.unstubAllGlobals())

  it('orders, merges repeats, handles shortage, opens pickup, and records combined payment once', async () => {
    loginAs('member-001')
    const first = await createOrder('product-001', 'campaign-001', 'campaign-variant-001', 3)
    const repeated = await createOrder('product-001', 'campaign-001', 'campaign-variant-001', 2)
    expect(repeated.id).toBe(first.id)
    expect(repeated.quantity).toBe(5)
    expect(await getMemberOrders()).toHaveLength(1)
    await expect(createOrder('product-001', 'campaign-001', 'campaign-variant-001', 1)).rejects.toThrow('超過剩餘額度')

    loginAs('admin-001')
    await changeCampaignStatus('product-001', 'campaign-001', 'close')
    await changeCampaignStatus('product-001', 'campaign-001', 'order')
    await recordArrival('product-001', 'campaign-001', 'campaign-variant-001', 2, '先到兩件')
    await expect(openPickup('product-001', 'campaign-001', 'campaign-variant-001', '2099-02-01T00:00:00.000Z')).rejects.toThrow('到貨數量不足')
    await cancelShortageQuantity(first.id, 3, '供應商缺貨兩件')
    expect(effectiveQuantity(api.orders[0])).toBe(3)
    expect(api.orders[0].adjustments.at(-1).reason).toContain('供應商缺貨')
    await recordArrival('product-001', 'campaign-001', 'campaign-variant-001', 1)
    await openPickup('product-001', 'campaign-001', 'campaign-variant-001', '2099-02-01T00:00:00.000Z')

    const receipt = await completePickup([first.id], 'member-001', 'cash')
    expect(receipt.amount).toBe(450)
    expect(api.orders[0]).toMatchObject({ status: 'completed', payment: { status: 'paid', method: 'cash', amount: 450 } })
    expect(api.products[0].campaigns[0].status).toBe('completed')
    await expect(completePickup([first.id], 'member-001', 'cash')).rejects.toThrow('已結算')
  })

  it('blocks non-admin users from recording arrivals', async () => {
    loginAs('member-001')
    await expect(recordArrival('product-001', 'campaign-001', 'campaign-variant-001', 1)).rejects.toThrow('沒有操作權限')
    expect(api.products[0].campaigns[0].variants[0].arrivedQuantity).toBe(0)
  })
})
