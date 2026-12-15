
<template>
  <header class="demo-navigation">
    <RouterLink :to="{ name: 'home' }">
      會員前台
    </RouterLink>

    <RouterLink :to="{ name: 'admin' }">
      管理後台
    </RouterLink>
  </header>

  <RouterView />
</template>

<style scoped>
.demo-navigation {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #dee2e6;
}

.demo-navigation a {
  padding: 8px 16px;
  border-radius: 6px;
  color: #606266;
  text-decoration: none;
}

.demo-navigation .router-link-exact-active {
  color: #fff;
  background-color: #409eff;
}
</style>
