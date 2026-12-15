<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../stores/authStore'

const authStore = useAuthStore()

const returnRoute = computed(() => {
  if (authStore.isAdmin) return { name: 'admin' }
  if (authStore.isMember) return { name: 'home' }

  return { name: 'login' }
})
</script>

<template>
  <main class="container py-5 text-center">
    <h1>403</h1>
    <h2>存取權限不足</h2>

    <p class="mb-4">
      你沒有權限瀏覽此頁面。
    </p>

    <RouterLink
      :to="returnRoute"
      class="btn-solid theme-primary"
    >
      返回安全頁面
    </RouterLink>
  </main>
</template>