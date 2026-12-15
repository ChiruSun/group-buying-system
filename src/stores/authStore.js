import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { MEMBER_ROLE } from '../constants/member'
import * as authService from '../services/authService'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(null)

  const isLoggedIn = computed(
    () => currentUser.value !== null
  )

  const isAdmin = computed(
    () => currentUser.value?.role === MEMBER_ROLE.ADMIN
  )

  const isMember = computed(
    () => currentUser.value?.role === MEMBER_ROLE.MEMBER
  )

  function login(memberId) {
    currentUser.value = authService.login(memberId)
  }

  function logout() {
    authService.logout()
    currentUser.value = null
  }

  function restoreSession() {
    currentUser.value = authService.getSession()
  }

  return {
    currentUser,
    isLoggedIn,
    isAdmin,
    isMember,
    login,
    logout,
    restoreSession,
  }
})