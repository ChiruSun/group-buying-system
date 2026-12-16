<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getProducts } from '../../services/productService'
import { createCampaign, updateCampaign, changeCampaignStatus, getCampaignStatus } from '../../services/campaignService'

const products = ref([])
const busy = ref(false)
const error = ref('')
const visible = ref(false)
const editingId = ref(null)
const form = ref({})
const now = ref(Date.now())
const rows = computed(() => products.value.flatMap(p => p.campaigns.map(c => ({ ...c, productId: p.id }))))
const activeProducts = computed(() => products.value.filter(p => p.isActive))
const availableVariants = computed(() => products.value.find(p => p.id === form.value.productId)?.variants.filter(v => v.isActive) ?? [])
const labels = { draft: '草稿', open: '開放訂購', closed: '已截單', awaiting_arrival: '等待到貨', fulfilling: '取貨中', completed: '已完成', cancelled: '已取消' }
const status = row => getCampaignStatus(row, now.value)
const formatDate = value => value ? new Date(value).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }) : '—'

async function refresh() {
  error.value = ''
  try {
    const data = await getProducts()
    if (!Array.isArray(data) || !data.every(p => Array.isArray(p.campaigns) && Array.isArray(p.variants))) throw new Error('資料格式錯誤')
    products.value = data
    now.value = Date.now()
  } catch (e) { error.value = '無法取得團購資料'; console.error(e) }
}
async function run(fn) {
  if (busy.value) return
  busy.value = true
  try { await fn() } catch (e) { ElMessage.error(e.message || '操作失敗'); console.error(e) }
  finally { busy.value = false }
}
function openEditor(row) {
  editingId.value = row?.id ?? null
  form.value = row ? {
    productId: row.productId, name: row.name,
    deadline: new Date(row.deadline), expectedArrivalAt: row.expectedArrivalAt ? new Date(row.expectedArrivalAt) : null,
    variants: row.variants.map(v => ({ productVariantId: v.productVariantId, unitPrice: v.unitPrice, quantityLimit: v.quantityLimit })),
  } : { productId: '', name: '', deadline: null, expectedArrivalAt: null, variants: [] }
  visible.value = true
}
function addVariant() {
  form.value.variants.push({ productVariantId: '', unitPrice: 0, quantityLimit: 1 })
}
function save() {
  return run(async () => {
    if (!form.value.productId || !form.value.deadline) throw new Error('請選擇商品及截單時間')
    if (editingId.value === null) await createCampaign(form.value.productId, form.value)
    else await updateCampaign(form.value.productId, editingId.value, form.value)
    visible.value = false
    ElMessage.success('儲存成功')
    await refresh()
  })
}
function transition(row, action, label) {
  return run(async () => {
    try { await ElMessageBox.confirm(`確定${label}「${row.name}」？`, '團購狀態', { type: 'warning' }) }
    catch { return }
    await changeCampaignStatus(row.productId, row.id, action)
    ElMessage.success('狀態已更新')
    await refresh()
  })
}
onMounted(() => run(refresh))
</script>

<template>
  <el-card v-loading="busy">
    <template #header>團購活動管理</template>
    <el-button type="primary" :disabled="busy" @click="openEditor()">新增活動</el-button>
    <el-button :disabled="busy" @click="run(refresh)">重新整理</el-button>
    <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon class="mt-3" />
    <el-table :data="rows" row-key="id" class="mt-3">
      <el-table-column prop="name" label="活動" min-width="150" />
      <el-table-column prop="productName" label="商品" min-width="120" />
      <el-table-column label="截單" min-width="180"><template #default="{ row }">{{ formatDate(row.deadline) }}</template></el-table-column>
      <el-table-column label="狀態" width="110"><template #default="{ row }"><el-tag>{{ labels[status(row)] }}</el-tag></template></el-table-column>
      <el-table-column label="操作" min-width="200">
        <template #default="{ row }">
          <template v-if="row.status === 'draft'">
            <el-button link type="primary" :disabled="busy" @click="openEditor(row)">編輯</el-button>
            <el-button link type="success" :disabled="busy" @click="transition(row, 'open', '開團')">開團</el-button>
            <el-button link type="danger" :disabled="busy" @click="transition(row, 'cancel', '取消草稿')">取消</el-button>
          </template>
          <el-button v-if="row.status === 'open'" link type="warning" :disabled="busy" @click="transition(row, 'close', '截單')">截單</el-button>
          <el-button v-if="status(row) === 'closed'" link type="primary" :disabled="busy" @click="transition(row, 'order', '確認供應商訂貨')">確認訂貨</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
  <el-dialog v-model="visible" :title="editingId === null ? '新增團購' : '編輯草稿'" width="min(720px, 95vw)" :close-on-click-modal="!busy" :close-on-press-escape="!busy" :show-close="!busy">
    <el-form label-position="top" :disabled="busy" @submit.prevent="save">
      <el-form-item label="商品" required>
        <el-select v-model="form.productId" :disabled="editingId !== null" @change="form.variants = []">
          <el-option v-for="p in activeProducts" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="活動名稱" required><el-input v-model="form.name" /></el-form-item>
      <el-form-item label="截單時間（本機時區）" required><el-date-picker v-model="form.deadline" type="datetime" /></el-form-item>
      <el-form-item label="預計到貨（本機時區）"><el-date-picker v-model="form.expectedArrivalAt" type="datetime" /></el-form-item>
      <el-form-item label="規格、單價、限量" required>
        <div style="width:100%">
          <div v-for="(v, i) in form.variants" :key="i" style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px">
            <el-select v-model="v.productVariantId" placeholder="選擇規格" style="width:160px">
              <el-option v-for="item in availableVariants" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
            <el-input-number v-model="v.unitPrice" :min="0" :precision="0" aria-label="單價" />
            <el-input-number v-model="v.quantityLimit" :min="1" :precision="0" aria-label="限量" />
            <el-button type="danger" link @click="form.variants.splice(i, 1)">移除</el-button>
          </div>
          <el-button :disabled="!form.productId" @click="addVariant">新增規格</el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="busy" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="busy" @click="save">儲存</el-button>
    </template>
  </el-dialog>
</template>
