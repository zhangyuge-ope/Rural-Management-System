<template>
  <div class="page-container">
    <div class="page-header">
      <h2>退役军人管理</h2>
      <div class="header-actions">
        <ExcelUpload
          service-type="退役军人"
          :template-columns="templateColumns"
          :on-import="handleImport"
        />
        <el-button type="primary" @click="showAddDialog = true">新增记录</el-button>
      </div>
    </div>
    <el-table :data="filteredServices('退役军人')" stripe border>
      <el-table-column prop="residentName" label="姓名" width="100" />
      <el-table-column prop="idCard" label="身份证号" width="180" />
      <el-table-column prop="remark" label="备注" min-width="200" />
      <el-table-column label="操作" width="80">
        <template #default><el-button size="small" type="primary">编辑</el-button></template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="showAddDialog" title="新增退役军人记录" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="姓名" required><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="身份证号" required><el-input v-model="form.idCard" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" /></el-form-item>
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
const form = reactive({ name: '', idCard: '', remark: '' })

const templateColumns = [
  { label: '姓名', prop: 'residentName' },
  { label: '身份证号', prop: 'idCard' },
  { label: '服役年限', prop: 'remark' },
  { label: '备注', prop: 'remark' },
]

function filteredServices(type: string) {
  return appStore.civilServices.filter(s => s.serviceType === type)
}

function confirmAdd() {
  appStore.addCivilService({
    id: 0, residentName: form.name, idCard: form.idCard,
    amount: 0, startDate: '', endDate: '',
    status: '享受中', serviceType: '退役军人', remark: form.remark,
  })
  ElMessage.success('新增成功')
  showAddDialog.value = false
  form.name = ''; form.idCard = ''; form.remark = ''
}

function handleImport(data: Record<string, any>[]) {
  data.forEach(item => {
    appStore.addCivilService({
      id: 0,
      residentName: item.residentName || item.姓名 || '',
      idCard: item.idCard || item.身份证号 || '',
      amount: 0, startDate: '', endDate: '',
      status: '享受中',
      serviceType: '退役军人',
      remark: item.remark || item.服役年限 || item.备注 || '',
    })
  })
}
</script>

<style scoped>
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 8px; }
.header-actions { display: flex; gap: 8px; align-items: center; }
</style>
