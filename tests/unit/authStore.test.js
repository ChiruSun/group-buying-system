import {
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
  vi,
} from 'vitest'

import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from '../../src/stores/authStore'

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())

    const storage = new Map()

    vi.stubGlobal('localStorage', {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => {
        storage.set(key, String(value))
      },
      removeItem: key => storage.delete(key),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('初始狀態為未登入', () => {
    const store = useAuthStore()

    expect(store.currentUser).toBeNull()
    expect(store.isLoggedIn).toBe(false)
  })

  it('一般會員可正常登入', () => {
    const store = useAuthStore()

    store.login('member-001')

    expect(store.isLoggedIn).toBe(true)
    expect(store.isMember).toBe(true)
    expect(store.isAdmin).toBe(false)
  })

  it('管理者可正常登入', () => {
    const store = useAuthStore()

    store.login('admin-001')

    expect(store.isAdmin).toBe(true)
    expect(store.isMember).toBe(false)
  })

  it('停權會員不得登入', () => {
    const store = useAuthStore()

    expect(() => store.login('member-003'))
      .toThrow('此帳號已停權')

    expect(store.isLoggedIn).toBe(false)
  })

  it('不存在的會員不得登入', () => {
    const store = useAuthStore()

    expect(() => store.login('unknown'))
      .toThrow('找不到會員')
  })

  it('可恢復登入狀態', () => {
    useAuthStore().login('member-001')

    setActivePinia(createPinia())

    const store = useAuthStore()
    store.restoreSession()

    expect(store.isLoggedIn).toBe(true)
    expect(store.currentUser.id).toBe('member-001')
  })

  it('無效的登入紀錄應被清除', () => {
    localStorage.setItem(
      'group-buying:session',
      'unknown'
    )

    const store = useAuthStore()
    store.restoreSession()

    expect(store.isLoggedIn).toBe(false)
    expect(
      localStorage.getItem('group-buying:session')
    ).toBeNull()
  })

  it('登出後應清除登入狀態', () => {
    const store = useAuthStore()

    store.login('member-001')
    store.logout()

    expect(store.isLoggedIn).toBe(false)
    expect(store.currentUser).toBeNull()
    expect(
      localStorage.getItem('group-buying:session')
    ).toBeNull()
  })
})