<template>
  <div class="member-layout">
    <header class="border-bottom">
      <nav class="container py-3 d-flex justify-content-between align-items-center">
        <RouterLink
          :to="{ name: 'home' }"
          class="text-decoration-none"
        >
          團購訂單管理系統
        </RouterLink>

        <RouterLink :to="{ name: 'admin' }">
          管理後台
        </RouterLink>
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