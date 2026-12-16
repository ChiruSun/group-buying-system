<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getMembers,
  createInvitation,
  updateMemberStatus,
} from '../../services/memberService'
import {
  MEMBER_ROLE,
  MEMBER_STATUS,
} from '../../constants/member'

const router = useRouter()
const members = ref(getMembers())
const keyword = ref('')
const invitationUrl = ref('')

const filteredMembers = computed(() => {
  const value = keyword.value.trim().toLowerCase()

  return members.value.filter(member =>
    member.name.toLowerCase().includes(value)
  )
})

function toggleStatus(member) {
  const status = member.status === MEMBER_STATUS.ACTIVE
    ? MEMBER_STATUS.SUSPENDED
    : MEMBER_STATUS.ACTIVE

  try {
    updateMemberStatus(member.id, status)
    members.value = getMembers()
    ElMessage.success('會員狀態已更新')
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function generateInvitation() {
  const invitation = createInvitation()

  const route = router.resolve({
    name: 'invite',
    query: { token: invitation.token },
  })

  invitationUrl.value = new URL(
    route.href,
    window.location.href
  ).href
}

async function copyInvitation() {
  try {
    await navigator.clipboard.writeText(invitationUrl.value)
    ElMessage.success('邀請連結已複製')
  } catch {
    ElMessage.error('複製失敗，請手動複製連結')
  }
}
</script>

<template>
  <section class="member-management">
    <h1>會員管理</h1>

    <el-card>
      <template #header>會員邀請</template>

      <el-button type="primary" @click="generateInvitation">
        產生邀請連結
      </el-button>

      <div v-if="invitationUrl" class="invitation-result">
        <el-input :model-value="invitationUrl" readonly />

        <el-button @click="copyInvitation">
          複製連結
        </el-button>
      </div>
    </el-card>

    <el-card>
      <template #header>會員列表</template>

      <el-input
        v-model="keyword"
        placeholder="搜尋會員名稱"
        clearable
      />

      <el-table :data="filteredMembers" stripe>
        <el-table-column prop="name" label="會員名稱" />

        <el-table-column label="角色" width="100">
          <template #default="{ row }">
            {{ row.role === MEMBER_ROLE.ADMIN ? '管理者' : '會員' }}
          </template>
        </el-table-column>

        <el-table-column label="狀態" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.status === MEMBER_STATUS.ACTIVE
                ? 'success'
                : 'danger'"
            >
              {{ row.status === MEMBER_STATUS.ACTIVE ? '正常' : '停權' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button
              v-if="row.role !== MEMBER_ROLE.ADMIN"
              :type="row.status === MEMBER_STATUS.ACTIVE
                ? 'danger'
                : 'success'"
              plain
              @click="toggleStatus(row)"
            >
              {{ row.status === MEMBER_STATUS.ACTIVE ? '停權' : '恢復' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </section>
</template>

<style scoped>
.member-management {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.invitation-result {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}

.invitation-result :deep(.el-input) {
  flex: 1 1 240px;
  min-width: 0;
}

.el-table {
  margin-top: 16px;
}
</style>
