<template>
  <div class="page-container">
    <div class="page-header">
      <h2>医保管理</h2>
      <div class="header-actions">
        <ExcelUpload
          service-type="医保"
          :template-columns="templateColumns"
          :on-import="handleImport"
        />
        <el-button type="primary" @click="showAddDialog = true">新增记录</el-button>
      </div>
    </div>
    <el-table :data="filteredServices('医保')" stripe border>
      <el-table-column prop="residentName" label="姓名" width="100" />
      <el-table-column prop="idCard" label="身份证号" width="180" />
      <el-table-column prop="status" label="参保状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === '享受中' || row.status === '已参保' ? 'success' : 'warning'" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="80">
        <template #default><el-button size="small" type="primary">编辑</el-button></template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showAddDialog" title="新增医保记录" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名" required><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="身份证号" required><el-input v-model="form.idCard" /></el-form-item>
        <el-form-item label="参保状态">
          <el-select v-model="form.status">
            <el-option label="已参保" value="已参保" />
            <el-option label="未参保" value="未参保" />
          </el-select>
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
const form = reactive({ name: '', idCard: '', status: '已参保' })

const templateColumns = [
  { label: '姓名', prop: 'residentName' },
  { label: '身份证号', prop: 'idCard' },
  { label: '参保状态', prop: 'status' },
]

function filteredServices(type: string) {
  return appStore.civilServices.filter(s => s.serviceType === type)
}

function confirmAdd() {
  appStore.addCivilService({
    id: 0, residentName: form.name, idCard: form.idCard,
    amount: 0, startDate: '', endDate: '',
    status: form.status as '已参保' | '未参保', serviceType: '医保', remark: '',
  })
  ElMessage.success('新增成功')
  showAddDialog.value = false
  form.name = ''; form.idCard = ''; form.status = '已参保'
}

function handleImport(data: Record<string, any>[]) {
  data.forEach(item => {
    appStore.addCivilService({
      id: 0,
      residentName: item.residentName || item.姓名 || '',
      idCard: item.idCard || item.身份证号 || '',
      amount: 0, startDate: '', endDate: '',
      status: (item.status === '已参保' || item.参保状态 === '已参保') ? '已参保' : '未参保',
      serviceType: '医保',
      remark: item.remark || item.备注 || '',
    })
  })
}
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px; }
.header-actions { display: flex; gap: 8px; align-items: center; }
</style>
