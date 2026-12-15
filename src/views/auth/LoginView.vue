<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { getMembers } from '../../services/memberService'

const router = useRouter()
const authStore = useAuthStore()

const members = getMembers()
const selectedMemberId = ref('')
const errorMessage = ref('')

async function handleLogin() {
  errorMessage.value = ''

  if (!selectedMemberId.value) {
    errorMessage.value = '請選擇登入帳號'
    return
  }

  try {
    authStore.login(selectedMemberId.value)

    await router.replace({
      name: authStore.isAdmin ? 'admin' : 'home',
    })
  } catch (error) {
    errorMessage.value = error.message
  }
}
</script>

<template>
  <section class="card">
    <div class="card-body">
      <h1 class="mb-3 text-center">會員登入</h1>

      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label for="member" class="mb-2">
            選擇測試帳號
          </label>

          <select
            id="member"
            v-model="selectedMemberId"
            class="w-100 p-2"
          >
            <option value="" disabled>
              請選擇會員
            </option>

            <option
              v-for="member in members"
              :key="member.id"
              :value="member.id"
            >
              {{ member.name }}
            </option>
          </select>
        </div>

        <p
          v-if="errorMessage"
          class="login-error"
          role="alert"
        >
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          class="btn-solid theme-primary w-100"
        >
          登入
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.login-error {
  color: #dc3545;
}
</style>