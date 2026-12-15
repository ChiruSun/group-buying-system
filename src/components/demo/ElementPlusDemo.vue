
<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useCounterStore } from '../../stores/counterStore'
import { getDemoProducts } from '../../services/demoService'

const counterStore = useCounterStore()
const inputValue = ref('')
const dialogVisible = ref(false)
const apiProducts = ref([])
const isLoading = ref(false)
const errorMessage = ref('')

const tableData = [
  {
    id: 'P001',
    name: '測試商品 A',
    quantity: 20,
  },
  {
    id: 'P002',
    name: '測試商品 B',
    quantity: 35,
  },
  {
    id: 'P003',
    name: '測試商品 C',
    quantity: 12,
  },
]

const showMessage = () => {
  if (!inputValue.value.trim()) {
    ElMessage.warning('請輸入測試內容')
    return
  }

  ElMessage.success(`輸入內容：${inputValue.value}`)
}

async function fetchDemoProducts() {
  if (isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''
  apiProducts.value = []

  try {
    apiProducts.value = await getDemoProducts()
    ElMessage.success('資料取得成功')
  } catch (error) {
    errorMessage.value = '無法取得測試商品資料'
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

</script>

<template>
  <section class="element-plus-demo">
    <h2>Element Plus 整合測試</h2>
    <el-card>
  <template #header>
    <span>Axios HTTP Request 測試</span>
  </template>

  <el-button
    type="primary"
    :loading="isLoading"
    :disabled="isLoading"
    @click="fetchDemoProducts"
  >
    取得測試資料
  </el-button>

  <el-alert
    v-if="errorMessage"
    :title="errorMessage"
    type="error"
    :closable="false"
    class="api-error"
  />

  <el-table
    v-if="apiProducts.length"
    :data="apiProducts"
    stripe
    border
    class="api-table"
  >
    <el-table-column prop="id" label="商品編號" />
    <el-table-column prop="name" label="商品名稱" />
    <el-table-column prop="price" label="價格" />
  </el-table>
</el-card>
<el-card>
  <template #header>
    <span>Pinia 全域狀態測試</span>
  </template>

  <p>
    共用計數器：{{ counterStore.count }}
  </p>

  <p>
    雙倍數值：{{ counterStore.doubleCount }}
  </p>

  <el-button
    type="primary"
    @click="counterStore.increment()"
  >
    增加
  </el-button>

  <el-button @click="counterStore.decrement()">
    減少
  </el-button>

  <el-button
    type="danger"
    plain
    @click="counterStore.reset()"
  >
    重設
  </el-button>
</el-card>

    <el-card>
      <template #header>
        <span>表單與按鈕測試</span>
      </template>

      <el-form label-position="top">
        <el-form-item label="測試內容">
          <el-input
            v-model="inputValue"
            placeholder="請輸入任意文字"
            clearable
          />
        </el-form-item>

        <el-button
          type="primary"
          @click="showMessage"
        >
          顯示訊息
        </el-button>

        <el-button @click="dialogVisible = true">
          開啟 Dialog
        </el-button>
      </el-form>
    </el-card>

    <el-card>
      <template #header>
        <span>商品表格測試</span>
      </template>

      <el-table :data="tableData" stripe border>
        <el-table-column
          prop="id"
          label="商品編號"
          width="110"
        />

        <el-table-column
          prop="name"
          label="商品名稱"
          min-width="140"
        />

        <el-table-column
          prop="quantity"
          label="數量"
          width="90"
        />
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="Dialog 測試"
      width="min(90vw, 420px)"
      append-to-body
    >
      <p>Element Plus Dialog 正常運作。</p>

      <template #footer>
        <el-button
          type="primary"
          @click="dialogVisible = false"
        >
          確認
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.element-plus-demo {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.element-plus-demo h2 {
  margin: 0;
}

.api-table,
.api-error {
  margin-top: 16px;
}
</style>
