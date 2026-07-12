<template>
  <div class="page-container">
    <div class="page-header">
      <h2>党员管理</h2>
      <el-button type="primary" @click="showAddDialog = true">新增党员</el-button>
    </div>

    <el-table :data="appStore.partyMembers" stripe border>
      <el-table-column prop="name" label="姓名" width="100" />
      <el-table-column prop="naturalGroup" label="自然组" width="100" />
      <el-table-column prop="age" label="年龄" width="60" />
      <el-table-column prop="partyDuty" label="党内职务" width="120" />
      <el-table-column prop="partyAge" label="党龄(年)" width="80" />
      <el-table-column prop="joinPartyDate" label="入党日期" width="120" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column label="三委成员" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.isCommitteeMember" type="success" size="small">{{ row.committeeRole }}</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="editMember(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteMember(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="showAddDialog" :title="isEditing ? '编辑党员' : '新增党员'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名" required>
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="自然组" required>
          <el-select v-model="form.naturalGroup" style="width:100%">
            <el-option v-for="g in appStore.groups" :key="g" :label="g" :value="g" />
          </el-select>
        </el-form-item>
        <el-form-item label="年龄" required>
          <el-input-number v-model="form.age" :min="18" :max="120" />
        </el-form-item>
        <el-form-item label="入党日期" required>
          <el-date-picker v-model="form.joinPartyDate" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="党内职务">
          <el-input v-model="form.partyDuty" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="三委成员">
          <el-switch v-model="form.isCommitteeMember" />
        </el-form-item>
        <el-form-item v-if="form.isCommitteeMember" label="三委职务">
          <el-input v-model="form.committeeRole" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="saveMember">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'

const appStore = useAppStore()
const showAddDialog = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  name: '',
  naturalGroup: '',
  age: 30,
  joinPartyDate: '',
  partyDuty: '',
  phone: '',
  isCommitteeMember: false,
  committeeRole: '',
})

function resetForm() {
  form.name = ''
  form.naturalGroup = ''
  form.age = 30
  form.joinPartyDate = ''
  form.partyDuty = ''
  form.phone = ''
  form.isCommitteeMember = false
  form.committeeRole = ''
  isEditing.value = false
  editingId.value = null
}

function editMember(row: any) {
  isEditing.value = true
  editingId.value = row.id
  Object.assign(form, {
    name: row.name,
    naturalGroup: row.naturalGroup,
    age: row.age,
    joinPartyDate: row.joinPartyDate,
    partyDuty: row.partyDuty,
    phone: row.phone,
    isCommitteeMember: row.isCommitteeMember,
    committeeRole: row.committeeRole,
  })
  showAddDialog.value = true
}

function saveMember() {
  if (!form.name || !form.naturalGroup || !form.joinPartyDate) {
    ElMessage.warning('请填写完整信息')
    return
  }
  if (isEditing.value && editingId.value) {
    const idx = appStore.partyMembers.findIndex(m => m.id === editingId.value)
    if (idx !== -1) {
      appStore.partyMembers[idx] = { ...appStore.partyMembers[idx], ...form }
    }
    ElMessage.success('编辑成功')
  } else {
    const newId = Math.max(...appStore.partyMembers.map(m => m.id)) + 1
    const partyAge = new Date().getFullYear() - new Date(form.joinPartyDate).getFullYear()
    appStore.partyMembers.push({
      id: newId,
      residentId: 0,
      ...form,
      partyAge,
    } as any)
    ElMessage.success('新增成功')
  }
  showAddDialog.value = false
  resetForm()
}

function deleteMember(id: number) {
  ElMessageBox.confirm('确定删除该党员？', '提示').then(() => {
    appStore.partyMembers = appStore.partyMembers.filter(m => m.id !== id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}
</script>
