import {
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
  vi,
} from 'vitest'

import {
  getMembers,
  getMember,
  createInvitation,
  acceptInvitation,
  updateMemberStatus,
} from '../../src/services/memberService'

import { login } from '../../src/services/authService'

describe('Member Service', () => {
  beforeEach(() => {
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

  it('應取得初始會員資料', () => {
    expect(getMembers()).toHaveLength(4)
  })

  it('應成功停權及恢復會員', () => {
    updateMemberStatus('member-001', 'suspended')

    expect(getMember('member-001').status)
      .toBe('suspended')

    updateMemberStatus('member-001', 'active')

    expect(getMember('member-001').status)
      .toBe('active')
  })

  it('不得停權管理者', () => {
    expect(() =>
      updateMemberStatus('admin-001', 'suspended')
    ).toThrow()
  })

  it('停權會員不得登入', () => {
    updateMemberStatus('member-001', 'suspended')

    expect(() => login('member-001')).toThrow()
  })

  it('應透過邀請建立新會員並允許登入', () => {
    const invitation = createInvitation()

    const member = acceptInvitation(
      invitation.token,
      '新會員'
    )

    expect(getMembers()).toHaveLength(5)
    expect(member.role).toBe('member')
    expect(member.status).toBe('active')
    expect(login(member.id).id).toBe(member.id)
  })

  it('邀請連結不得重複使用', () => {
    const invitation = createInvitation()

    acceptInvitation(invitation.token, '會員 A')

    expect(() =>
      acceptInvitation(invitation.token, '會員 B')
    ).toThrow('此邀請連結已使用')
  })

  it('無效邀請不得建立會員', () => {
    expect(() =>
      acceptInvitation('invalid-token', '新會員')
    ).toThrow()
  })

  it('會員名稱不得為空白', () => {
    const invitation = createInvitation()

    expect(() =>
      acceptInvitation(invitation.token, '   ')
    ).toThrow()
  })
})