<template>
  <main class="auth-layout">
    <div class="auth-content">
      <div class="brand">團購訂單管理系統</div>
      <RouterView />
    </div>
  </main>
</template>

<style scoped>
.auth-layout {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100dvh;
  padding: 16px;
}

.auth-content {
  width: 100%;
  max-width: 420px;
}
</style>