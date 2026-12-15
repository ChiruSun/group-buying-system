<template>
  <el-container class="admin-layout">
    <el-aside width="200px" class="admin-sidebar">
      <h3 class="admin-brand">團購管理後台</h3>

      <el-menu
        router
        :default-active="$route.path"
      >
        <el-menu-item index="/admin">
          管理首頁
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="admin-body">
      <el-header class="admin-header">
        <span>管理後台</span>

        <RouterLink :to="{ name: 'home' }">
          <el-button>返回會員前台</el-button>
        </RouterLink>
      </el-header>

      <el-main>
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.admin-layout {
  min-height: 100dvh;
}

.admin-sidebar {
  border-right: 1px solid var(--el-border-color);
}

.admin-brand {
  padding: 20px 16px;
  margin: 0;
  font-size: 18px;
}

.admin-body {
  min-width: 0;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--el-border-color);
}

@media (max-width: 767px) {
  .admin-sidebar {
    display: none;
  }

  .admin-header {
    padding: 0 12px;
  }
}
</style>