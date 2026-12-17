<script setup>
import { ref, onMounted } from 'vue'
import { getMemberOrders, updateOrder, effectiveQuantity, orderAmount } from '../../services/orderService'
import { getProducts } from '../../services/productService'
import { getCampaignStatus } from '../../services/campaignService'
import { isOrderReadyForPickup, isOverduePickup } from '../../services/fulfillmentRules'
const orders=ref([]), campaigns=ref([]), busy=ref(false), error=ref(''), amounts=ref({})
function campaign(o){return campaigns.value.find(c=>c.productId===o.productId&&c.id===o.campaignId)}
function editable(o){const c=campaign(o);return c && o.status!=='completed' && getCampaignStatus(c)==='open'}
function label(o){if(o.status==='completed')return '已取貨／已付款';if(o.status==='cancelled')return '已取消';if(isOrderReadyForPickup(o,campaigns.value))return isOverduePickup(o,campaign(o))?'待取貨（已逾期）':'待取貨';return campaign(o)&&getCampaignStatus(campaign(o))==='open'?'訂購中':'等待到貨'}
async function load() {
  busy.value = true
  error.value = ''
  try {
    const [memberOrders, products] = await Promise.all([getMemberOrders(), getProducts()])
    campaigns.value = products.flatMap(product => product.campaigns.map(item => ({
      ...item,
      productId: product.id,
      imageUrl: product.imageUrl,
    })))
    orders.value = memberOrders
    amounts.value = Object.fromEntries(orders.value.map(o => [o.id, effectiveQuantity(o)]))
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
async function change(o,n){if(busy.value)return;busy.value=true;error.value='';try{await updateOrder(o.id,n);await load()}catch(e){error.value=e.message}finally{busy.value=false}}
onMounted(load)
</script>
<template>
  <section class="container py-3">
    <h1>我的團購</h1>
    <RouterLink to="/">返回商城</RouterLink>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="busy">處理中…</p>
    <p v-else-if="!orders.length">沒有訂單</p>

    <article v-for="o in orders" :key="o.id" class="card order">
      <div class="thumbnail">
        <img
          v-if="campaign(o)?.imageUrl"
          :key="campaign(o).imageUrl"
          :src="campaign(o).imageUrl"
          :alt="o.productName"
          loading="lazy"
          @error="$event.target.hidden = true"
        />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
             stroke-linejoin="round" aria-hidden="true">
          <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5V14"/>
        </svg>
      </div>

      <div class="details">
        <div class="heading">
          <h2>{{ o.productName }}</h2>
          <span class="status" :data-status="label(o)">{{ label(o) }}</span>
        </div>
        <p class="variant">{{ o.variantName }}<span v-if="campaign(o)?.name"> · {{ campaign(o).name }}</span></p>
        <div class="summary">
          <span>有效數量 <b>{{ effectiveQuantity(o) }}</b></span>
          <strong>NT$ {{ orderAmount(o) }}</strong>
        </div>
      </div>

      <p v-if="isOrderReadyForPickup(o, campaigns)" class="notice"
         :class="{ overdue: isOverduePickup(o, campaign(o)) }">
        取貨期限：{{ new Date(campaign(o).variants.find(v => v.id === o.campaignVariantId)?.pickupDeadline).toLocaleString('zh-TW') }}
      </p>
      <p v-if="o.pickup" class="notice">
        取貨完成：{{ new Date(o.pickup.completedAt).toLocaleString('zh-TW') }}｜
        付款：{{ ({ cash: '現金', bank_transfer: '銀行轉帳', other: '其他' })[o.payment?.method] }}｜
        金額 NT$ {{ o.payment?.amount }}
      </p>
      <form v-if="editable(o)" @submit.prevent="change(o, amounts[o.id])">
        <label :for="`qty-${o.id}`">修改有效數量</label>
        <input :id="`qty-${o.id}`" v-model.number="amounts[o.id]" type="number" min="0" required class="form-control"/>
        <button class="btn btn-solid theme-primary" :disabled="busy">儲存</button>
        <button type="button" class="btn cancel" :disabled="busy || !effectiveQuantity(o)" @click="change(o, 0)">取消訂購</button>
      </form>
    </article>
  </section>
</template>

<style scoped>
.card.order {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 20px 24px;
  margin: 16px 0;
  padding: 24px;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.thumbnail {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  width: 100%;
  place-items: center;
  align-self: start;
  aspect-ratio: 1;
  background: var(--surface);
  border-radius: 10px;
  overflow: hidden;
}
.thumbnail img {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  object-fit: cover;
}
.thumbnail svg { width: 36%; color: #888; }
.thumbnail img:not([hidden]) + svg, .thumbnail img[hidden] { display: none; }
.details { display: flex; flex-direction: column; }
.heading, .summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.heading h2 { margin: 0; font-size: 20px; }
.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface);
  color: var(--steel);
  font-size: 13px;
  font-weight: 600;
}
.status::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.status[data-status="等待到貨"] { color: #862b00; background: #ffdfb3; }
.status[data-status="等待到貨"]::before { background: #e45100; }
.status[data-status="訂購中"] { color: #285aa7; background: #edf4ff; }
.status[data-status="待取貨"] { color: #005642; background: #baf6e6; }
.status[data-status="待取貨（已逾期）"], .order .overdue { color: #ad3030; background: #fff0ef; }
.variant { margin: 8px 0 16px; color: var(--steel); }
.summary { margin-top: auto; font-variant-numeric: tabular-nums; }
.summary b { margin-left: 6px; }
.summary strong { font-size: 22px; font-weight: 600; }
.notice, .order form { grid-column: 1 / -1; }
.notice { margin: 0; padding: 12px 16px; border-radius: 8px; background: var(--surface); }
.cancel { margin-left: auto; }
@media (max-width: 600px) {
  .card.order { grid-template-columns: 76px minmax(0, 1fr); padding: 16px; gap: 16px 12px; }
  .heading { flex-direction: column-reverse; align-items: flex-start; }
  .heading h2, .summary strong { font-size: 18px; }
  .variant { margin: 6px 0 10px; }
  .order form .btn { padding-inline: 12px; }
}
</style>
