import members from '../mocks/members.json'
import {
  MEMBER_ROLE,
  MEMBER_STATUS,
} from '../constants/member'

const STORAGE_KEY = 'group-buying:members-data'

function getData() {
  const stored = localStorage.getItem(STORAGE_KEY)

  if (stored) {
    return JSON.parse(stored)
  }

  return {
    members: members.map(member => ({ ...member })),
    invitations: [],
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function getMembers() {
  return getData().members
}

export function getMember(memberId) {
  return getMembers().find(member => member.id === memberId)
}

export function getInvitations() {
  return getData().invitations
}

export function updateMemberStatus(memberId, status) {
  const data = getData()
  const member = data.members.find(item => item.id === memberId)

  if (!member) {
    throw new Error('找不到會員')
  }

  if (member.role === MEMBER_ROLE.ADMIN) {
    throw new Error('不得變更管理者狀態')
  }

  if (!Object.values(MEMBER_STATUS).includes(status)) {
    throw new Error('無效的會員狀態')
  }

  member.status = status
  saveData(data)

  return member
}

export function createInvitation() {
  const data = getData()

  const invitation = {
    token: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    usedAt: null,
    memberId: null,
  }

  data.invitations.push(invitation)
  saveData(data)

  return invitation
}

export function getInvitation(token) {
  return getInvitations().find(item => item.token === token)
}

export function acceptInvitation(token, name) {
  const data = getData()

  const invitation = data.invitations.find(
    item => item.token === token
  )

  const memberName = String(name ?? '').trim()

  if (!invitation) {
    throw new Error('無效的邀請連結')
  }

  if (invitation.usedAt) {
    throw new Error('此邀請連結已使用')
  }

  if (!memberName) {
    throw new Error('請輸入會員名稱')
  }

  const member = {
    id: crypto.randomUUID(),
    name: memberName,
    role: MEMBER_ROLE.MEMBER,
    status: MEMBER_STATUS.ACTIVE,
  }

  data.members.push(member)

  invitation.usedAt = new Date().toISOString()
  invitation.memberId = member.id

  saveData(data)

  return member
}