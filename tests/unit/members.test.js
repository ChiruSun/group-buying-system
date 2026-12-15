import { describe, it, expect } from 'vitest'
import members from '../../src/mocks/members.json'
import {
  MEMBER_ROLE,
  MEMBER_STATUS,
} from '../../src/constants/member'

describe('Mock Members', () => {
  it('會員 ID 不得重複', () => {
    const ids = members.map(member => member.id)

    expect(new Set(ids).size).toBe(members.length)
  })

  it('會員必須具有完整欄位', () => {
    members.forEach(member => {
      expect(member.id).toBeTruthy()
      expect(member.name).toBeTruthy()
      expect(member.role).toBeTruthy()
      expect(member.status).toBeTruthy()
    })
  })

  it('會員角色必須有效', () => {
    members.forEach(member => {
      expect(Object.values(MEMBER_ROLE)).toContain(member.role)
    })
  })

  it('會員狀態必須有效', () => {
    members.forEach(member => {
      expect(Object.values(MEMBER_STATUS)).toContain(member.status)
    })
  })

  it('僅存在一位管理者', () => {
    const admins = members.filter(
      member => member.role === MEMBER_ROLE.ADMIN
    )

    expect(admins).toHaveLength(1)
  })
})