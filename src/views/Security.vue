<template>
  <div class="page-container">
    <div class="page-header">
      <h2>安全生产</h2>
      <el-select v-model="activeSection" placeholder="请选择功能" style="width: 200px">
        <el-option v-for="item in sectionOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- 安全检查 -->
    <template v-if="activeSection === 'check'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openCheckDialog()">新增检查</el-button>
        <span class="section-title">安全检查记录</span>
      </div>
      <el-table :data="appStore.safetyChecks" stripe border>
        <el-table-column prop="checkType" label="检查类型" width="120" />
        <el-table-column prop="location" label="检查地点" width="150" />
        <el-table-column prop="description" label="检查情况" min-width="200" />
        <el-table-column prop="severity" label="严重程度" width="80">
          <template #default="{ row }">
            <el-tag :type="row.severity === '严重' ? 'danger' : row.severity === '一般' ? 'warning' : 'info'">{{ row.severity }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '已整改' ? 'success' : 'warning'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="检查日期" width="120" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openCheckDialog(row)">编辑</el-button>
            <el-button v-if="row.status !== '已整改'" size="small" type="success" @click="resolveCheck(row)">整改</el-button>
            <el-button size="small" type="danger" @click="deleteCheck(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 安全培训 -->
    <template v-if="activeSection === 'training'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openCheckDialog()">新增培训</el-button>
        <span class="section-title">安全培训记录</span>
      </div>
      <el-table :data="appStore.safetyChecks" stripe border>
        <el-table-column prop="checkType" label="培训主题" width="150" />
        <el-table-column prop="location" label="培训地点" width="150" />
        <el-table-column prop="description" label="培训内容" min-width="200" />
        <el-table-column prop="createdAt" label="培训日期" width="120" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openCheckDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteCheck(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 安全检查对话框 -->
    <el-dialog v-model="checkDialog.visible" :title="checkDialog.isEdit ? '编辑检查' : '新增检查'" width="550px">
      <el-form :model="checkDialog.form" label-width="100px">
        <el-form-item label="检查类型">
          <el-select v-model="checkDialog.form.checkType" style="width:100%">
            <el-option label="消防安全" value="消防安全" />
            <el-option label="用电安全" value="用电安全" />
            <el-option label="建筑安全" value="建筑安全" />
            <el-option label="食品安全" value="食品安全" />
            <el-option label="交通安全" value="交通安全" />
            <el-option label="安全培训" value="安全培训" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查地点">
          <el-input v-model="checkDialog.form.location" />
        </el-form-item>
        <el-form-item label="检查情况">
          <el-input v-model="checkDialog.form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="严重程度">
          <el-select v-model="checkDialog.form.severity" style="width:100%">
            <el-option label="严重" value="严重" />
            <el-option label="一般" value="一般" />
            <el-option label="轻微" value="轻微" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="checkDialog.form.status" style="width:100%">
            <el-option label="待处理" value="待处理" />
            <el-option label="整改中" value="整改中" />
            <el-option label="已整改" value="已整改" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="checkDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveCheck">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'

const appStore = useAppStore()
const activeSection = ref('check')

const sectionOptions = [
  { value: 'check', label: '安全检查' },
  { value: 'training', label: '安全培训' },
]

// 安全检查对话框
const checkDialog = reactive({
  visible: false, isEdit: false,
  form: { checkType: '消防安全', location: '', description: '', severity: '一般', status: '待处理' },
})
function openCheckDialog(row?: any) {
  if (row) { checkDialog.isEdit = true; checkDialog.form = { ...row } }
  else { checkDialog.isEdit = false; checkDialog.form = { checkType: '消防安全', location: '', description: '', severity: '一般', status: '待处理' } }
  checkDialog.visible = true
}
async function saveCheck() {
  try {
    if (checkDialog.isEdit) { await appStore.updateSafetyCheck(checkDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addSafetyCheck(checkDialog.form); ElMessage.success('新增成功') }
    checkDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function resolveCheck(row: any) {
  try { await appStore.updateSafetyCheck({ ...row, status: '已整改' }); ElMessage.success('已整改') }
  catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function deleteCheck(row: any) {
  try { await ElMessageBox.confirm('确认删除？', '提示'); await appStore.deleteSafetyCheck(row.id); ElMessage.success('删除成功') } catch {}
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.section-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
</style>
