<script setup>
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/authStore";

const router = useRouter();
const authStore = useAuthStore();

async function handleLogout() {
  authStore.logout();
  await router.replace({ name: "login" });
}
</script>

<template>
  <el-container class="admin-layout">
    <el-aside width="200px" class="admin-sidebar">
      <h3 class="admin-brand">團購管理後台</h3>

      <el-menu router :default-active="$route.path">
        <el-menu-item index="/admin"> 管理首頁 </el-menu-item>
        <el-menu-item index="/admin/members"> 會員管理 </el-menu-item>
        <el-menu-item index="/admin/products">商品管理</el-menu-item>
        <el-menu-item index="/admin/campaigns">團購活動管理</el-menu-item>
        <el-menu-item index="/admin/orders">訂單管理</el-menu-item>
        <el-menu-item index="/admin/arrivals">到貨管理</el-menu-item>
        <el-menu-item index="/admin/pickups">取貨與付款</el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="admin-body">
      <el-header class="admin-header">
        <span>管理後台</span>

        <div class="admin-actions">
          <template v-if="authStore.isLoggedIn">
            <span>{{ authStore.currentUser.name }}</span>

            <el-button @click="router.push({ name: 'home' })">
              會員前台
            </el-button>

            <el-button type="danger" plain @click="handleLogout">
              登出
            </el-button>
          </template>

          <el-button
            v-else
            type="primary"
            @click="router.push({ name: 'login' })"
          >
            登入
          </el-button>
        </div>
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

.admin-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 767px) {
  .admin-header {
    height: auto;
    min-height: 60px;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px;
  }
  .admin-layout { flex-direction: column; }
  .admin-sidebar { width: 100% !important; border-right: 0; border-bottom: 1px solid var(--el-border-color); }
  .admin-sidebar :deep(.el-menu) { display: flex; flex-wrap: wrap; }

  .admin-header {
    padding: 0 12px;
  }
}
</style>
