import { beforeEach, describe, it, expect } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCounterStore } from '../../src/stores/counterStore'

describe('Counter Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('初始數值應為 0', () => {
    const store = useCounterStore()

    expect(store.count).toBe(0)
    expect(store.doubleCount).toBe(0)
  })

  it('應正確增加數值', () => {
    const store = useCounterStore()

    store.increment()

    expect(store.count).toBe(1)
  })

  it('應正確減少數值', () => {
    const store = useCounterStore()

    store.increment()
    store.increment()
    store.decrement()

    expect(store.count).toBe(1)
  })

  it('應正確計算雙倍數值', () => {
    const store = useCounterStore()

    store.increment()
    store.increment()

    expect(store.doubleCount).toBe(4)
  })

  it('應正確重設數值', () => {
    const store = useCounterStore()

    store.increment()
    store.reset()

    expect(store.count).toBe(0)
    expect(store.doubleCount).toBe(0)
  })
})