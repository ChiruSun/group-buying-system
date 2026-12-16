<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getOrders } from '../../services/orderService'
import { getCampaigns, getCampaignStatus } from '../../services/campaignService'
import { cancelShortageQuantity, openPickup, recordArrival } from '../../services/fulfillmentService'
import { variantEffectiveQuantity } from '../../services/fulfillmentRules'
import { effectiveQuantity } from '../../services/orderRules'
import { getMembers } from '../../services/memberService'

const campaigns = ref([])
const orders = ref([])
const members = ref([])
const busy = ref(false)
const error = ref('')
const arrivalForms = reactive({})
const shortageForms = reactive({})
const arrivalCampaigns = computed(() => campaigns.value.filter(campaign => ['awaiting_arrival', 'fulfilling'].includes(campaign.status)))
const memberName = id => members.value.find(member => member.id === id)?.name || id
const keyFor = (campaign, variant) => `${campaign.productId}:${campaign.id}:${variant.id}`
const needed = (campaign, variant) => variantEffectiveQuantity(orders.value, campaign.productId, campaign.id, variant.id)
const orderCampaign = order => campaigns.value.find(campaign => campaign.id === order.campaignId && campaign.productId === order.productId)
const shortageOrders = computed(() => orders.value.filter(order => {
  const campaign = orderCampaign(order)
  const variant = campaign?.variants.find(item => item.id === order.campaignVariantId)
  return effectiveQuantity(order) > 0 && !order.pickup && ['awaiting_arrival', 'fulfilling'].includes(campaign?.status) && variant?.arrivalStatus !== 'ready'
}))

async function load() {
  busy.value = true
  error.value = ''
  try {
    const [nextCampaigns, nextOrders] = await Promise.all([getCampaigns(), getOrders()])
    campaigns.value = nextCampaigns
    orders.value = nextOrders
    members.value = getMembers()
    for (const campaign of arrivalCampaigns.value) {
      for (const variant of campaign.variants) {
        const key = keyFor(campaign, variant)
        arrivalForms[key] ??= { quantity: 1, note: '', pickupDeadline: new Date(Date.now() + 7 * 86400000) }
      }
    }
    for (const order of shortageOrders.value) shortageForms[order.id] ??= { quantity: effectiveQuantity(order), reason: '' }
  } catch (cause) { error.value = cause.message || '無法載入到貨資料' }
  finally { busy.value = false }
}

async function run(action, success) {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try { await action(); ElMessage.success(success); await load() }
  catch (cause) { error.value = cause.message || '操作失敗' }
  finally { busy.value = false }
}

function receive(campaign, variant) {
  const form = arrivalForms[keyFor(campaign, variant)]
  return run(() => recordArrival(campaign.productId, campaign.id, variant.id, form.quantity, form.note), '到貨已登記')
}

function release(campaign, variant) {
  const form = arrivalForms[keyFor(campaign, variant)]
  return run(() => openPickup(campaign.productId, campaign.id, variant.id, form.pickupDeadline), '已開放取貨')
}

function adjustShortage(order) {
  const form = shortageForms[order.id]
  return run(() => cancelShortageQuantity(order.id, form.quantity, form.reason), '缺貨數量已調整')
}

const formatDate = value => value ? new Date(value).toLocaleString('zh-TW') : '—'
onMounted(load)
</script>

<template>
  <section class="container-fluid px-0">
    <h1 class="h3">到貨與缺貨管理</h1>
    <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon class="mb-3" />
    <el-button class="mb-3" :loading="busy" @click="load">重新整理</el-button>

    <el-empty v-if="!busy && !arrivalCampaigns.length" description="目前沒有等待到貨或取貨中的活動" />
    <el-card v-for="campaign in arrivalCampaigns" :key="campaign.id" class="mb-3">
      <template #header>{{ campaign.productName }}｜{{ campaign.name }}</template>
      <div v-for="variant in campaign.variants" :key="variant.id" class="arrival-variant">
        <div class="mb-2">
          <strong>{{ variant.variantName }}</strong>
          <span class="ms-2">需求 {{ needed(campaign, variant) }} 件｜已到 {{ variant.arrivedQuantity || 0 }} 件｜{{ variant.arrivalStatus === 'ready' ? '開放取貨' : (variant.arrivalStatus === 'partial' ? '部分到貨' : '等待到貨') }}</span>
        </div>
        <p v-if="variant.readyAt" class="text-muted">開放時間：{{ formatDate(variant.readyAt) }}｜取貨期限：{{ formatDate(variant.pickupDeadline) }}</p>
        <ul v-if="variant.arrivals?.length" class="small text-muted mb-2">
          <li v-for="(arrival, index) in variant.arrivals" :key="index">{{ formatDate(arrival.receivedAt) }}｜+{{ arrival.quantity }} 件{{ arrival.note ? `｜${arrival.note}` : '' }}</li>
        </ul>
        <div v-if="variant.arrivalStatus !== 'ready'" class="arrival-controls">
          <el-input-number v-model="arrivalForms[keyFor(campaign, variant)].quantity" :min="1" :precision="0" :disabled="busy" aria-label="本次到貨數量" />
          <el-input v-model="arrivalForms[keyFor(campaign, variant)].note" placeholder="到貨備註（選填）" :disabled="busy" />
          <el-button type="primary" :disabled="busy" @click="receive(campaign, variant)">登記到貨</el-button>
          <el-date-picker v-model="arrivalForms[keyFor(campaign, variant)].pickupDeadline" type="datetime" placeholder="取貨截止時間" :disabled="busy" />
          <el-button type="success" :disabled="busy || variant.arrivedQuantity < needed(campaign, variant) || !needed(campaign, variant)" @click="release(campaign, variant)">開放取貨</el-button>
        </div>
      </div>
    </el-card>

    <h2 class="h5 mt-4">供應商缺貨調整</h2>
    <p class="text-muted">輸入調整後的有效數量；系統會保留取消數量及原因。已開放取貨的規格不在此列。</p>
    <el-table :data="shortageOrders" v-loading="busy" row-key="id" class="shortage-table">
      <el-table-column label="會員" min-width="110"><template #default="{ row }">{{ memberName(row.memberId) }}</template></el-table-column>
      <el-table-column prop="productName" label="商品" min-width="120" />
      <el-table-column prop="variantName" label="規格" min-width="100" />
      <el-table-column label="目前數量" width="95"><template #default="{ row }">{{ effectiveQuantity(row) }}</template></el-table-column>
      <el-table-column label="調整後數量" min-width="150"><template #default="{ row }"><el-input-number v-model="shortageForms[row.id].quantity" :min="0" :max="effectiveQuantity(row) - 1" :precision="0" :disabled="busy" /></template></el-table-column>
      <el-table-column label="缺貨原因" min-width="180"><template #default="{ row }"><el-input v-model="shortageForms[row.id].reason" placeholder="必填" :disabled="busy" /></template></el-table-column>
      <el-table-column label="操作" width="115"><template #default="{ row }"><el-button type="warning" :disabled="busy" @click="adjustShortage(row)">確認調整</el-button></template></el-table-column>
    </el-table>
    <el-empty v-if="!busy && !shortageOrders.length" description="目前沒有可調整的缺貨訂單" />
  </section>
</template>

<style scoped>
.arrival-variant { padding: 12px 0; border-bottom: 1px solid var(--el-border-color-lighter); }
.arrival-controls { display: grid; grid-template-columns: minmax(120px, .7fr) minmax(160px, 1.4fr) auto minmax(220px, 1.2fr) auto; gap: 8px; align-items: center; }
@media (max-width: 767px) { .arrival-controls { grid-template-columns: 1fr; } .shortage-table { min-width: 820px; } }
</style>
