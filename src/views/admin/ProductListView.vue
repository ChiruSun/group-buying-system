<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../../services/productService'

const products = ref([])
const loading = ref(false)
const busy = ref(false)
const error = ref('')
const visible = ref(false)
const editingId = ref(null)
const locked = ref(false)
const existingVariantIds = ref([])
const form = ref(emptyForm())

function emptyForm() {
  return { name: '', description: '', imageUrl: '', isActive: true, variants: [] }
}

async function loadProducts() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    const data = await getProducts()
    if (!Array.isArray(data) || !data.every(p => p && Array.isArray(p.variants) && Array.isArray(p.campaigns))) {
      throw new Error('商品資料格式錯誤')
    }
    products.value = data
  } catch (e) {
    error.value = '無法取得商品資料'
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function openEditor(row) {
  if (busy.value) return
  editingId.value = row?.id ?? null
  locked.value = false
  existingVariantIds.value = []
  form.value = emptyForm()
  if (!row) { visible.value = true; return }
  busy.value = true
  try {
    const p = await getProduct(row.id)
    if (!Array.isArray(p.variants) || !Array.isArray(p.campaigns)) throw new Error('商品資料格式錯誤')
    locked.value = p.campaigns.length > 0
    existingVariantIds.value = p.variants.map(v => v.id)
    form.value = {
      name: p.name, description: p.description, imageUrl: p.imageUrl,
      isActive: p.isActive, variants: p.variants.map(v => ({ ...v })),
    }
    visible.value = true
  } catch (e) {
    ElMessage.error('無法取得單筆商品')
    console.error(e)
  } finally { busy.value = false }
}

function addVariant() {
  form.value.variants.push({ id: crypto.randomUUID(), name: '', isActive: true })
}

async function saveProduct() {
  if (busy.value) return
  const payload = {
    name: form.value.name.trim(), description: form.value.description.trim(),
    imageUrl: form.value.imageUrl.trim(), isActive: form.value.isActive,
    variants: form.value.variants.map(v => ({ ...v, name: v.name.trim() })),
  }
  if (!payload.name || payload.variants.some(v => !v.name)) {
    ElMessage.warning('商品與規格名稱不可空白'); return
  }
  if (new Set(payload.variants.map(v => v.name)).size !== payload.variants.length) {
    ElMessage.warning('規格名稱不可重複'); return
  }
  busy.value = true
  try {
    if (editingId.value === null) await createProduct(payload)
    else await updateProduct(editingId.value, payload)
    visible.value = false
    ElMessage.success('儲存成功')
    await loadProducts()
  } catch (e) {
    ElMessage.error(e.message || '儲存失敗')
    console.error(e)
  } finally { busy.value = false }
}

async function removeProduct(row) {
  if (busy.value) return
  busy.value = true
  try {
    try { await ElMessageBox.confirm(`確定刪除「${row.name}」？`, '刪除商品', { type: 'warning' }) }
    catch { return }
    await deleteProduct(row.id)
    ElMessage.success('刪除成功')
    await loadProducts()
  } catch (e) {
    ElMessage.error(e.message || '刪除失敗')
    console.error(e)
  } finally { busy.value = false }
}

onMounted(loadProducts)
</script>

<template>
  <el-card>
    <template #header>商品管理</template>
    <el-button type="primary" :disabled="busy || loading" @click="openEditor()">新增商品</el-button>
    <el-button :disabled="busy || loading" @click="loadProducts">重新整理</el-button>
    <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon class="mt-3" />
    <el-table :data="products" v-loading="loading || busy" row-key="id" class="mt-3">
      <el-table-column prop="name" label="商品名稱" min-width="140" />
      <el-table-column label="規格" width="80"><template #default="{ row }">{{ row.variants.length }}</template></el-table-column>
      <el-table-column label="狀態" width="90"><template #default="{ row }"><el-tag :type="row.isActive ? 'success' : 'info'">{{ row.isActive ? '啟用' : '停用' }}</el-tag></template></el-table-column>
      <el-table-column label="操作" min-width="160">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="busy || loading" @click="openEditor(row)">編輯</el-button>
          <el-button link type="danger" :disabled="busy || loading || row.campaigns.length > 0" @click="removeProduct(row)">刪除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
  <el-dialog v-model="visible" :title="editingId === null ? '新增商品' : '編輯商品'" width="min(640px, 95vw)" :close-on-click-modal="!busy" :close-on-press-escape="!busy" :show-close="!busy">
    <el-form label-position="top" :model="form" :disabled="busy" @submit.prevent="saveProduct">
      <el-form-item label="商品名稱" required><el-input v-model="form.name" :disabled="locked" /></el-form-item>
      <el-form-item label="描述"><el-input v-model="form.description" type="textarea" /></el-form-item>
      <el-form-item label="圖片 URL"><el-input v-model="form.imageUrl" /></el-form-item>
      <el-form-item label="啟用"><el-switch v-model="form.isActive" /></el-form-item>
      <el-form-item label="商品規格">
        <div style="width: 100%">
          <div v-for="variant in form.variants" :key="variant.id" style="display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-bottom:8px">
            <el-input v-model="variant.name" placeholder="規格名稱" :disabled="locked && existingVariantIds.includes(variant.id)" />
            <el-switch v-model="variant.isActive" aria-label="規格啟用狀態" />
          </div>
          <el-button @click="addVariant">新增規格</el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="busy" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="busy" @click="saveProduct">儲存</el-button>
    </template>
  </el-dialog>
</template>
