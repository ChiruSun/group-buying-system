
<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <main class="container py-5">
    <h1 class="mb-3">
      團購訂單管理系統
    </h1>

    <p class="mb-4">
      Bootstrap 6.0.0-alpha.2 整合測試
    </p>

    <div class="row g-3">
      <div class="col-12 md:col-6">
        <section class="card h-100">
          <div class="card-body">
            <h2>會員前台</h2>

            <p>Bootstrap 元件樣式測試</p>

            <button
              type="button"
              class="btn-solid theme-primary"
              @click="count++"
            >
              測試按鈕
            </button>

            <p class="mt-3 mb-0">
              點擊次數：{{ count }}
            </p>
          </div>
        </section>
      </div>

      <div class="col-12 md:col-6">
        <section class="card h-100">
          <div class="card-body">
            <h2>RWD 測試</h2>

            <p>
              手機顯示單欄，
              平板及桌面顯示雙欄。
            </p>

            <button
              type="button"
              class="btn-text theme-primary"
              @click="count = 0"
            >
              重設計數
            </button>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>
