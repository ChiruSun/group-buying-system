<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { listPickupOrders, completePickup, paymentMethods } from '../../services/fulfillmentService'
import { isOrderReadyForPickup, isOverduePickup, prepareSettlement } from '../../services/fulfillmentRules'
import { effectiveQuantity, orderAmount } from '../../services/orderRules'
import { getMembers } from '../../services/memberService'

const orders = ref([])
const campaigns = ref([])
const members = ref([])
const selectedMemberId = ref('')
const selection = ref([])
const paymentMethod = ref('cash')
const busy = ref(false)
const error = ref('')
const memberOptions = computed(() => [...new Set(readyOrders.value.map(order => order.memberId))].map(id => ({ id, name: members.value.find(member => member.id === id)?.name || id })))
const readyOrders = computed(() => orders.value.filter(order => isOrderReadyForPickup(order, campaigns.value)))
const visibleOrders = computed(() => readyOrders.value.filter(order => order.memberId === selectedMemberId.value))
const total = computed(() => {
  try { return prepareSettlement(orders.value, campaigns.value, selection.value.map(order => order.id), selectedMemberId.value).amount }
  catch { return 0 }
})
const memberName = id => members.value.find(member => member.id === id)?.name || id
const campaignFor = order => campaigns.value.find(item => item.productId === order.productId && item.id === order.campaignId)
const overdue = order => isOverduePickup(order, campaignFor(order))
const formatDate = value => value ? new Date(value).toLocaleString('zh-TW') : '—'

async function load() {
  busy.value = true
  error.value = ''
  try {
    const data = await listPickupOrders()
    orders.value = data.orders
    campaigns.value = data.campaigns
    members.value = getMembers()
    if (!memberOptions.value.some(item => item.id === selectedMemberId.value)) selectedMemberId.value = memberOptions.value[0]?.id || ''
    selection.value = []
  } catch (cause) { error.value = cause.message || '無法載入待取貨資料' }
  finally { busy.value = false }
}

async function settle() {
  if (busy.value) return
  if (!selection.value.length) { error.value = '請選擇本次取貨訂單'; return }
  busy.value = true
  error.value = ''
  try {
    const receipt = await completePickup(selection.value.map(order => order.id), selectedMemberId.value, paymentMethod.value)
    ElMessage.success(`取貨及收款完成，應收 NT$ ${receipt.amount}`)
    await load()
  } catch (cause) { error.value = cause.message || '結帳失敗' }
  finally { busy.value = false }
}

onMounted(load)
</script>

<template>
  <section class="container-fluid px-0">
    <h1 class="h3">取貨與付款</h1>
    <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon class="mb-3" />
    <div class="pickup-toolbar">
      <el-select v-model="selectedMemberId" placeholder="選擇會員" :disabled="busy" @change="selection = []">
        <el-option v-for="member in memberOptions" :key="member.id" :label="member.name" :value="member.id" />
      </el-select>
      <el-select v-model="paymentMethod" aria-label="付款方式" :disabled="busy">
        <el-option v-for="method in paymentMethods" :key="method.value" :label="method.label" :value="method.value" />
      </el-select>
      <el-button :loading="busy" @click="load">重新整理</el-button>
      <el-button type="primary" :disabled="busy || !selection.length" @click="settle">確認取貨並收款 NT$ {{ total }}</el-button>
    </div>
    <p class="text-muted">可合併同一會員多筆已開放取貨的訂單；單筆訂單不可拆分，確認後即記錄取貨與全額付款。</p>
    <el-table :data="visibleOrders" v-loading="busy" row-key="id" @selection-change="selection = $event">
      <el-table-column type="selection" width="48" />
      <el-table-column label="商品／活動" min-width="190"><template #default="{ row }">{{ row.productName }}｜{{ campaignFor(row)?.name }}</template></el-table-column>
      <el-table-column prop="variantName" label="規格" min-width="100" />
      <el-table-column label="數量" width="80"><template #default="{ row }">{{ effectiveQuantity(row) }}</template></el-table-column>
      <el-table-column label="金額" width="110"><template #default="{ row }">NT$ {{ orderAmount(row) }}</template></el-table-column>
      <el-table-column label="取貨期限" min-width="175"><template #default="{ row }"><el-tag v-if="overdue(row)" type="danger">逾期</el-tag> {{ formatDate(campaignFor(row)?.variants.find(item => item.id === row.campaignVariantId)?.pickupDeadline) }}</template></el-table-column>
      <el-table-column label="會員" min-width="110"><template #default="{ row }">{{ memberName(row.memberId) }}</template></el-table-column>
    </el-table>
    <el-empty v-if="!busy && !readyOrders.length" description="目前沒有待取貨訂單" />
  </section>
</template>

<style scoped>
.pickup-toolbar { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0; }
.pickup-toolbar :deep(.el-select) { min-width: 160px; }
@media (max-width: 767px) { .pickup-toolbar { align-items: stretch; flex-direction: column; } .pickup-toolbar :deep(.el-select) { width: 100%; } }
</style>
