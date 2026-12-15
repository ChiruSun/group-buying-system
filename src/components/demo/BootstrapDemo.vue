
<script setup>
import { useCounterStore } from '../../stores/counterStore'

const counterStore = useCounterStore()
</script>

<template>
  <main class="container py-5">
    <h1 class="mb-3">
      團購訂單管理系統
    </h1>

    <p class="mb-4">
      Bootstrap 6 + Pinia 整合測試
    </p>

    <div class="row g-3">
      <div class="col-12 md:col-6">
        <section class="card h-100">
          <div class="card-body">
            <h2>會員前台</h2>

            <p>
              共用計數器：{{ counterStore.count }}
            </p>

            <p>
              雙倍數值：{{ counterStore.doubleCount }}
            </p>

            <div class="d-flex flex-wrap gap-2">
              <button
                type="button"
                class="btn-solid theme-primary"
                @click="counterStore.increment()"
              >
                增加
              </button>

              <button
                type="button"
                class="btn-solid theme-primary"
                @click="counterStore.decrement()"
              >
                減少
              </button>

              <button
                type="button"
                class="btn-text theme-primary"
                @click="counterStore.reset()"
              >
                重設
              </button>
            </div>
          </div>
        </section>
      </div>

      <div class="col-12 md:col-6">
        <section class="card h-100">
          <div class="card-body">
            <h2>跨頁面狀態測試</h2>

            <p>
              修改計數器後，切換至管理後台，
              確認計數仍然保留。
            </p>

            <RouterLink
              :to="{ name: 'admin' }"
              class="btn-solid theme-primary"
            >
              前往管理後台
            </RouterLink>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>
