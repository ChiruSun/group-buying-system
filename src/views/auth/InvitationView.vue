<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  getInvitation,
  acceptInvitation,
} from '../../services/memberService'

const route = useRoute()
const router = useRouter()

const name = ref('')
const errorMessage = ref('')

const token = computed(() =>
  typeof route.query.token === 'string'
    ? route.query.token
    : ''
)

const invitation = computed(() =>
  getInvitation(token.value)
)

async function handleAccept() {
  errorMessage.value = ''

  try {
    acceptInvitation(token.value, name.value)
    await router.replace({ name: 'login' })
  } catch (error) {
    errorMessage.value = error.message
  }
}
</script>

<template>
  <section class="card">
    <div class="card-body">
      <h1 class="mb-3">會員邀請</h1>

      <p v-if="!invitation">
        無效的邀請連結
      </p>

      <p v-else-if="invitation.usedAt">
        此邀請連結已使用
      </p>

      <form v-else @submit.prevent="handleAccept">
        <div class="mb-3">
          <label for="name">會員名稱</label>

          <input
            id="name"
            v-model="name"
            class="w-100 p-2"
            required
          />
        </div>

        <p v-if="errorMessage" role="alert">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          class="btn-solid theme-primary w-100"
        >
          接受邀請
        </button>
      </form>

      <RouterLink
        :to="{ name: 'login' }"
        class="d-block mt-3"
      >
        返回登入
      </RouterLink>
    </div>
  </section>
</template>