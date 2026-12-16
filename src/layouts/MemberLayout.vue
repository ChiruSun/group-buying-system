<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

async function handleLogout() {
  authStore.logout()
  await router.replace({ name: 'login' })
}
</script>


<template>
  <div class="member-layout">
    <header class="border-bottom">
      <nav class="container py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <RouterLink
          :to="{ name: 'home' }"
          class="text-decoration-none"
        >
          團購訂單管理系統
        </RouterLink>

        <div class="d-flex flex-wrap justify-content-end align-items-center gap-2">
  <template v-if="authStore.isLoggedIn">
    <span>{{ authStore.currentUser.name }}</span>

    <RouterLink to="/my-orders">
      我的團購
    </RouterLink>

    <RouterLink
      v-if="authStore.isAdmin"
      :to="{ name: 'admin' }"
    >
      管理後台
    </RouterLink>

    <button
      type="button"
      class="btn-text theme-primary"
      @click="handleLogout"
    >
      登出
    </button>
  </template>

  <RouterLink
    v-else
    :to="{ name: 'login' }"
    class="btn-solid theme-primary"
  >
    登入
  </RouterLink>
</div>
      </nav>
    </header>

    <div class="member-content">
      <RouterView />
    </div>

    <footer class="border-top py-3 text-center">
      團購訂單管理系統
    </footer>
  </div>
</template>

<style scoped>
.member-layout {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.member-content {
  flex: 1;
}
</style>
