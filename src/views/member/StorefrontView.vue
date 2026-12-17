<script setup>
import { ref, computed, onMounted } from "vue";
import {
  getStorefront,
  getMemberOrders,
  createOrder,
  effectiveQuantity,
  orderAmount,
} from "../../services/orderService";
import { getCampaigns } from "../../services/campaignService";
import { memberPickupSummary } from "../../services/fulfillmentRules";
const campaigns = ref([]),
  orders = ref([]),
  allCampaigns = ref([]),
  selected = ref(null),
  dialog = ref(false);
const variantId = ref(""),
  quantity = ref(1),
  busy = ref(false),
  error = ref(""),
  message = ref("");
const variant = computed(() =>
  selected.value?.variants.find((v) => v.id === variantId.value),
);
const pending = computed(() =>
  orders.value.filter((o) => o.status === "active"),
);
const pickupSummary = computed(() =>
  memberPickupSummary(orders.value, allCampaigns.value),
);
const canSubmit = computed(
  () =>
    !busy.value &&
    variant.value &&
    Number.isSafeInteger(quantity.value) &&
    quantity.value > 0 &&
    quantity.value <= variant.value.remaining &&
    Date.parse(selected.value.deadline) > Date.now(),
);
async function refresh() {
  [campaigns.value, orders.value] = await Promise.all([
    getStorefront(),
    getMemberOrders(),
  ]);
  allCampaigns.value = await getCampaigns();
}
async function load() {
  busy.value = true;
  error.value = "";
  try {
    await refresh();
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
function open(c) {
  selected.value = c;
  variantId.value =
    c.variants.find((v) => v.remaining > 0)?.id ?? c.variants[0]?.id ?? "";
  quantity.value = 1;
  error.value = "";
  message.value = "";
  dialog.value = true;
}
async function submit() {
  if (!canSubmit.value) return;
  busy.value = true;
  error.value = "";
  message.value = "";
  try {
    await createOrder(
      selected.value.productId,
      selected.value.id,
      variantId.value,
      quantity.value,
    );
    dialog.value = false;
    message.value = "訂購成功";
    try {
      await refresh();
    } catch {
      error.value = "訂購已成功，但列表更新失敗，請重新整理。";
    }
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
onMounted(load);
</script>
<template>
  <section class="storefront">
    <div class="sky">
      <h1>團購商城</h1>
      <p>
        未完成訂購：{{
          pending.reduce((s, o) => s + effectiveQuantity(o), 0)
        }}
        件｜預計應付 NT$ {{ pending.reduce((s, o) => s + orderAmount(o), 0) }}
      </p>
      <RouterLink to="/my-orders">我的團購 <span aria-hidden="true">→</span></RouterLink>
    </div>
    <div class="catalog">
      <h2>開放團購</h2>
      <el-alert
        v-if="pickupSummary.orders.length"
        :title="`待取貨 ${pickupSummary.quantity} 件｜待付款 NT$ ${pickupSummary.amount}${pickupSummary.overdue ? '｜有逾期訂單' : ''}`"
        type="warning"
        :closable="false"
        show-icon
        class="mb-3"
      >
        <RouterLink to="/my-orders">查看我的團購與取貨期限</RouterLink>
      </el-alert>
      <p v-if="error && !dialog" role="alert">{{ error }}</p>
      <p v-if="message" role="status">{{ message }}</p>
      <p v-if="busy && !dialog" role="status">處理中…</p>
      <p v-else-if="!campaigns.length">目前沒有開放團購</p>
      <div class="products">
        <div v-for="c in campaigns" :key="c.id">
          <article class="card">
            <img
              v-if="c.imageUrl"
              :src="c.imageUrl"
              :alt="c.productName"
              class="img-fluid"
            />
            <h2 class="h5">{{ c.productName }}｜{{ c.name }}</h2>
            <p>截單：{{ new Date(c.deadline).toLocaleString("zh-TW") }}</p>
            <p>NT$ {{ Math.min(...c.variants.map((v) => v.unitPrice)) }} 起</p>
            <button
              class="btn btn-solid theme-primary"
              :disabled="busy"
              @click="open(c)"
            >
              查看詳情
            </button>
          </article>
        </div>
      </div>
    </div>
    <el-dialog
      v-model="dialog"
      title="商品詳情與訂購"
      width="min(92vw, 560px)"
      :close-on-click-modal="false"
      :show-close="!busy"
      :close-on-press-escape="!busy"
    >
      <template v-if="selected">
        <h2 class="h5">{{ selected.productName }}｜{{ selected.name }}</h2>
        <img
          v-if="selected.imageUrl"
          :src="selected.imageUrl"
          :alt="selected.productName"
          class="img-fluid"
        />
        <p>{{ selected.description }}</p>
        <p>截單：{{ new Date(selected.deadline).toLocaleString("zh-TW") }}</p>
        <p v-if="error" role="alert">{{ error }}</p>
        <form @submit.prevent="submit">
          <label for="variant">規格</label>
          <select
            id="variant"
            v-model="variantId"
            class="form-select"
            :disabled="busy"
            @change="quantity = 1"
          >
            <option
              v-for="v in selected.variants"
              :key="v.id"
              :value="v.id"
              :disabled="v.remaining === 0"
            >
              {{ v.variantName }}｜NT$ {{ v.unitPrice }}｜剩餘 {{ v.remaining }}
            </option>
          </select>
          <label for="qty">數量</label
          ><input
            id="qty"
            v-model.number="quantity"
            type="number"
            min="1"
            :max="variant?.remaining || 1"
            required
            class="form-control"
            :disabled="busy"
          />
          <p>確認金額：NT$ {{ (variant?.unitPrice || 0) * quantity }}</p>
          <button
            type="submit"
            class="btn btn-solid theme-primary"
            :disabled="!canSubmit"
          >
            {{ busy ? "訂購中…" : "確認訂購" }}
          </button>
        </form>
      </template>
    </el-dialog>
  </section>
</template>

