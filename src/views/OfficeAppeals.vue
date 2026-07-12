<template>
  <div class="page-container">
    <div class="page-header">
      <h2>诉求管理</h2>
      <el-select v-model="activeSection" placeholder="请选择功能" style="width: 200px">
        <el-option v-for="item in sectionOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- 诉求列表 -->
    <template v-if="activeSection === 'appeals'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openAppealDialog()">新增诉求</el-button>
        <span class="section-title">群众诉求</span>
      </div>
      <el-table :data="appStore.appeals" stripe border>
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="type" label="诉求类型" width="100" />
        <el-table-column prop="content" label="诉求内容" min-width="200" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '已办结' ? 'success' : row.status === '处理中' ? 'warning' : 'info'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="办理结果" min-width="150" />
        <el-table-column prop="createdAt" label="提交日期" width="120" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openAppealDialog(row)">编辑</el-button>
            <el-button v-if="row.status !== '已办结'" size="small" type="success" @click="resolveAppeal(row)">办结</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 诉求对话框 -->
    <el-dialog v-model="appealDialog.visible" :title="appealDialog.isEdit ? '编辑诉求' : '新增诉求'" width="550px">
      <el-form :model="appealDialog.form" label-width="100px">
        <el-form-item label="申请人">
          <el-input v-model="appealDialog.form.applicant" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="appealDialog.form.idCard" />
        </el-form-item>
        <el-form-item label="诉求类型">
          <el-select v-model="appealDialog.form.type" style="width:100%">
            <el-option label="民生诉求" value="民生诉求" />
            <el-option label="政策咨询" value="政策咨询" />
            <el-option label="投诉举报" value="投诉举报" />
            <el-option label="意见建议" value="意见建议" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="诉求内容">
          <el-input v-model="appealDialog.form.content" type="textarea" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="appealDialog.form.status" style="width:100%">
            <el-option label="待受理" value="待受理" />
            <el-option label="处理中" value="处理中" />
            <el-option label="已办结" value="已办结" />
          </el-select>
        </el-form-item>
        <el-form-item label="办理结果">
          <el-input v-model="appealDialog.form.result" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="appealDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveAppeal">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage } from 'element-plus'

const appStore = useAppStore()
const activeSection = ref('appeals')

const sectionOptions = [
  { value: 'appeals', label: '诉求列表' },
]

// 诉求对话框
const appealDialog = reactive({
  visible: false, isEdit: false,
  form: { applicant: '', idCard: '', type: '民生诉求', content: '', status: '待受理', result: '' },
})
function openAppealDialog(row?: any) {
  if (row) { appealDialog.isEdit = true; appealDialog.form = { ...row } }
  else { appealDialog.isEdit = false; appealDialog.form = { applicant: '', idCard: '', type: '民生诉求', content: '', status: '待受理', result: '' } }
  appealDialog.visible = true
}
async function saveAppeal() {
  try {
    if (appealDialog.isEdit) { await appStore.updateAppeal(appealDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addAppeal(appealDialog.form); ElMessage.success('新增成功') }
    appealDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function resolveAppeal(row: any) {
  try { await appStore.updateAppeal({ ...row, status: '已办结', result: '已办结' }); ElMessage.success('已办结') }
  catch (e: any) { ElMessage.error(e.message || '操作失败') }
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
