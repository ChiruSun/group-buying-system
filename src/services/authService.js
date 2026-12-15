import members from '../mocks/members.json'
import { MEMBER_STATUS } from '../constants/member'

const SESSION_KEY = 'group-buying:session'

export function login(memberId) {
  const member = members.find(
    member => member.id === memberId
  )

  if (!member) {
    throw new Error('找不到會員')
  }

  if (member.status !== MEMBER_STATUS.ACTIVE) {
    throw new Error('此帳號已停權')
  }

  localStorage.setItem(SESSION_KEY, member.id)

  return { ...member }
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export function getSession() {
  const memberId = localStorage.getItem(SESSION_KEY)

  if (!memberId) return null

  const member = members.find(
    member =>
      member.id === memberId &&
      member.status === MEMBER_STATUS.ACTIVE
  )

  if (!member) {
    logout()
    return null
  }

  return { ...member }
}