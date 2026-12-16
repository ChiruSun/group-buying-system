<script setup>
import { ref, onMounted } from 'vue'
import { getMemberOrders, updateOrder, effectiveQuantity, orderAmount } from '../../services/orderService'
import { getCampaigns, getCampaignStatus } from '../../services/campaignService'
import { isOrderReadyForPickup, isOverduePickup } from '../../services/fulfillmentRules'
const orders=ref([]), campaigns=ref([]), busy=ref(false), error=ref(''), amounts=ref({})
function campaign(o){return campaigns.value.find(c=>c.productId===o.productId&&c.id===o.campaignId)}
function editable(o){const c=campaign(o);return c && o.status!=='completed' && getCampaignStatus(c)==='open'}
function label(o){if(o.status==='completed')return '已取貨／已付款';if(o.status==='cancelled')return '已取消';if(isOrderReadyForPickup(o,campaigns.value))return isOverduePickup(o,campaign(o))?'待取貨（已逾期）':'待取貨';return campaign(o)&&getCampaignStatus(campaign(o))==='open'?'訂購中':'等待到貨'}
async function load(){busy.value=true;error.value='';try{[orders.value,campaigns.value]=await Promise.all([getMemberOrders(),getCampaigns()]);amounts.value=Object.fromEntries(orders.value.map(o=>[o.id,effectiveQuantity(o)]))}catch(e){error.value=e.message}finally{busy.value=false}}
async function change(o,n){if(busy.value)return;busy.value=true;error.value='';try{await updateOrder(o.id,n);await load()}catch(e){error.value=e.message}finally{busy.value=false}}
onMounted(load)
</script>
<template><section class="container py-3"><h1>我的團購</h1><RouterLink to="/">返回商城</RouterLink><p v-if="error" role="alert">{{ error }}</p><p v-if="busy">處理中…</p><p v-else-if="!orders.length">沒有訂單</p><article v-for="o in orders" :key="o.id" class="card p-3 my-3"><h2 class="h5">{{ o.productName }}｜{{ o.variantName }}</h2><p>{{ campaign(o)?.name }}｜{{ label(o) }}</p><p>有效數量 {{ effectiveQuantity(o) }}｜NT$ {{ orderAmount(o) }}</p><p v-if="isOrderReadyForPickup(o,campaigns)" :class="isOverduePickup(o,campaign(o)) ? 'text-danger' : ''">取貨期限：{{ new Date(campaign(o).variants.find(v=>v.id===o.campaignVariantId)?.pickupDeadline).toLocaleString('zh-TW') }}</p><p v-if="o.pickup">取貨完成：{{ new Date(o.pickup.completedAt).toLocaleString('zh-TW') }}｜付款：{{ ({cash:'現金',bank_transfer:'銀行轉帳',other:'其他'})[o.payment?.method] }}｜金額 NT$ {{ o.payment?.amount }}</p><form v-if="editable(o)" @submit.prevent="change(o,amounts[o.id])"><label :for="`qty-${o.id}`">修改有效數量</label><input :id="`qty-${o.id}`" v-model.number="amounts[o.id]" type="number" min="0" required class="form-control"/><button class="btn btn-solid theme-primary" :disabled="busy">儲存</button> <button type="button" class="btn" :disabled="busy || !effectiveQuantity(o)" @click="change(o,0)">取消訂購</button></form></article></section></template>
