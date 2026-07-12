<template>
  <div class="page-container">
    <div class="page-header">
      <h2>低保管理</h2>
      <div class="header-actions">
        <ExcelUpload
          service-type="低保"
          :template-columns="templateColumns"
          :on-import="handleImport"
        />
        <el-button type="primary" @click="showAddDialog = true">新增低保</el-button>
      </div>
    </div>
    <el-table :data="filteredServices('低保')" stripe border>
      <el-table-column prop="residentName" label="姓名" width="100" />
      <el-table-column prop="idCard" label="身份证号" width="180" />
      <el-table-column prop="amount" label="金额(元)" width="100" />
      <el-table-column prop="startDate" label="开始日期" width="120" />
      <el-table-column prop="endDate" label="到期日期" width="120">
        <template #default="{ row }">
          <span v-if="isExpiring(row.endDate)" style="color: #f56c6c; font-weight: bold">{{ row.endDate }}</span>
          <span v-else>{{ row.endDate || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === '享受中' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleStop(row)">停发</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增低保对话框 -->
    <el-dialog v-model="showAddDialog" title="新增低保" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名" required>
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="身份证号" required>
          <el-input v-model="form.idCard" placeholder="请输入身份证号" />
        </el-form-item>
        <el-form-item label="金额(元)" required>
          <el-input-number v-model="form.amount" :min="0" />
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker v-model="form.startDate" type="date" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="到期日期">
          <el-date-picker v-model="form.endDate" type="date" placeholder="选择日期" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAdd">确认新增</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'
import ExcelUpload from '@/components/ExcelUpload.vue'

const appStore = useAppStore()
const showAddDialog = ref(false)
const form = reactive({
  name: '',
  idCard: '',
  amount: 0,
  startDate: '',
  endDate: '',
})

const templateColumns = [
  { label: '姓名', prop: 'residentName' },
  { label: '身份证号', prop: 'idCard' },
  { label: '金额(元)', prop: 'amount' },
  { label: '开始日期', prop: 'startDate' },
  { label: '到期日期', prop: 'endDate' },
]

function filteredServices(type: string) {
  return appStore.civilServices.filter(s => s.serviceType === type)
}

function isExpiring(date?: string): boolean {
  if (!date) return false
  const days = (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 30
}

function handleEdit(row: any) {
  ElMessage.info('编辑功能开发中：' + row.residentName)
}

function handleStop(row: any) {
  ElMessage.success('已停发：' + row.residentName)
}

function confirmAdd() {
  appStore.addCivilService({
    id: 0,
    residentName: form.name,
    idCard: form.idCard,
    amount: form.amount,
    startDate: form.startDate || new Date().toISOString().split('T')[0],
    endDate: form.endDate || '',
    status: '享受中',
    serviceType: '低保',
    remark: '',
  })
  ElMessage.success('新增成功')
  showAddDialog.value = false
  form.name = ''
  form.idCard = ''
  form.amount = 0
  form.startDate = ''
  form.endDate = ''
}

function handleImport(data: Record<string, any>[]) {
  data.forEach(item => {
    appStore.addCivilService({
      id: 0,
      residentName: item.residentName || item.姓名 || '',
      idCard: item.idCard || item.身份证号 || '',
      amount: Number(item.amount || item.金额 || 0),
      startDate: item.startDate || item.开始日期 || new Date().toISOString().split('T')[0],
      endDate: item.endDate || item.到期日期 || '',
      status: '享受中',
      serviceType: '低保',
      remark: item.remark || item.备注 || '',
    })
  })
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 8px;
}
.header-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
