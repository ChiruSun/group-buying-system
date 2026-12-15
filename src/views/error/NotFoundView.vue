
<template>
  <main class="container py-5 text-center">
    <h1>404</h1>

    <h2>找不到頁面</h2>

    <p class="mb-4">
      你所瀏覽的頁面不存在。
    </p>

    <RouterLink
      :to="{ name: 'home' }"
      class="btn-solid theme-primary"
    >
      返回首頁
    </RouterLink>
  </main>
</template>
