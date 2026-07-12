<template>
  <div class="page-container">
    <div class="page-header">
      <h2>城建与国土</h2>
      <el-select v-model="activeSection" placeholder="请选择功能" style="width: 200px">
        <el-option v-for="item in sectionOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- 耕地资源 -->
    <template v-if="activeSection === 'farmland'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openFarmlandDialog()">新增耕地</el-button>
        <span class="section-title">耕地资源</span>
      </div>
      <el-table :data="appStore.farmlands" stripe border>
        <el-table-column prop="plotNumber" label="地块编号" width="120" />
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column prop="area" label="面积(亩)" width="80" />
        <el-table-column prop="owner" label="所有人" width="100" />
        <el-table-column prop="useType" label="用途" width="100" />
        <el-table-column prop="status" label="状态" width="80" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openFarmlandDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteFarmland(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 耕地管理 -->
    <template v-if="activeSection === 'farmlandMgmt'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openFarmlandDialog()">新增记录</el-button>
        <span class="section-title">耕地管理</span>
      </div>
      <el-table :data="appStore.farmlands" stripe border>
        <el-table-column prop="plotNumber" label="地块编号" width="120" />
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column prop="area" label="面积(亩)" width="80" />
        <el-table-column prop="owner" label="所有人" width="100" />
        <el-table-column prop="useType" label="用途" width="100" />
        <el-table-column prop="status" label="状态" width="80" />
        <el-table-column label="操作" width="220">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openFarmlandDialog(row)">编辑</el-button>
            <el-button size="small" type="success" @click="handleFarmlandAction(row, '流转')">流转</el-button>
            <el-button size="small" type="warning" @click="handleFarmlandAction(row, '承包')">承包</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 建房申请 -->
    <template v-if="activeSection === 'building'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openBuildingDialog()">新建申请</el-button>
        <span class="section-title">农民建房申请与审批</span>
      </div>
      <el-table :data="appStore.buildingApps" stripe border>
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column prop="area" label="面积(㎡)" width="80" />
        <el-table-column prop="reason" label="申请理由" min-width="150" />
        <el-table-column prop="status" label="审批状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已批准' ? 'success' : row.status === '已驳回' ? 'danger' : 'warning'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applyDate" label="申请日期" width="120" />
        <el-table-column label="操作" width="220">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openBuildingDialog(row)">编辑</el-button>
            <el-button v-if="row.status === '待审批'" size="small" type="success" @click="approveBuilding(row, '已批准')">批准</el-button>
            <el-button v-if="row.status === '待审批'" size="small" type="danger" @click="approveBuilding(row, '已驳回')">驳回</el-button>
            <el-button size="small" type="danger" @click="deleteBuildingApp(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 耕地对话框 -->
    <el-dialog v-model="farmlandDialog.visible" :title="farmlandDialog.isEdit ? '编辑耕地' : '新增耕地'" width="500px">
      <el-form :model="farmlandDialog.form" label-width="100px">
        <el-form-item label="地块编号">
          <el-input v-model="farmlandDialog.form.plotNumber" />
        </el-form-item>
        <el-form-item label="位置">
          <el-input v-model="farmlandDialog.form.location" />
        </el-form-item>
        <el-form-item label="面积(亩)">
          <el-input-number v-model="farmlandDialog.form.area" :min="0" :step="0.1" style="width:100%" />
        </el-form-item>
        <el-form-item label="所有人">
          <el-input v-model="farmlandDialog.form.owner" />
        </el-form-item>
        <el-form-item label="用途">
          <el-select v-model="farmlandDialog.form.useType" style="width:100%">
            <el-option label="耕地" value="耕地" />
            <el-option label="林地" value="林地" />
            <el-option label="园地" value="园地" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="farmlandDialog.form.status" style="width:100%">
            <el-option label="正常" value="正常" />
            <el-option label="流转中" value="流转中" />
            <el-option label="已承包" value="已承包" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="farmlandDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveFarmland">保存</el-button>
      </template>
    </el-dialog>

    <!-- 建房申请对话框 -->
    <el-dialog v-model="buildingDialog.visible" :title="buildingDialog.isEdit ? '编辑申请' : '新建申请'" width="500px">
      <el-form :model="buildingDialog.form" label-width="100px">
        <el-form-item label="申请人">
          <el-input v-model="buildingDialog.form.applicant" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="buildingDialog.form.idCard" />
        </el-form-item>
        <el-form-item label="位置">
          <el-input v-model="buildingDialog.form.location" />
        </el-form-item>
        <el-form-item label="面积(㎡)">
          <el-input-number v-model="buildingDialog.form.area" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="申请理由">
          <el-input v-model="buildingDialog.form.reason" type="textarea" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="buildingDialog.form.status" style="width:100%">
            <el-option label="待审批" value="待审批" />
            <el-option label="已批准" value="已批准" />
            <el-option label="已驳回" value="已驳回" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="buildingDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveBuildingApp">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'

const appStore = useAppStore()
const activeSection = ref('farmland')

const sectionOptions = [
  { value: 'farmland', label: '耕地资源' },
  { value: 'farmlandMgmt', label: '耕地管理' },
  { value: 'building', label: '建房审批' },
]

// 耕地对话框
const farmlandDialog = reactive({
  visible: false,
  isEdit: false,
  form: { plotNumber: '', location: '', area: 0, owner: '', useType: '耕地', status: '正常' },
})

function openFarmlandDialog(row?: any) {
  if (row) {
    farmlandDialog.isEdit = true
    farmlandDialog.form = { ...row }
  } else {
    farmlandDialog.isEdit = false
    farmlandDialog.form = { plotNumber: '', location: '', area: 0, owner: '', useType: '耕地', status: '正常' }
  }
  farmlandDialog.visible = true
}

async function saveFarmland() {
  try {
    if (farmlandDialog.isEdit) {
      await appStore.updateFarmland(farmlandDialog.form)
      ElMessage.success('更新成功')
    } else {
      await appStore.addFarmland(farmlandDialog.form)
      ElMessage.success('新增成功')
    }
    farmlandDialog.visible = false
  } catch (e: any) {
    ElMessage.error(e.message || '操作失败')
  }
}

async function deleteFarmland(row: any) {
  try {
    await ElMessageBox.confirm('确认删除该耕地记录？', '提示')
    await appStore.deleteFarmland(row.id)
    ElMessage.success('删除成功')
  } catch {}
}

async function handleFarmlandAction(row: any, action: string) {
  try {
    const status = action === '流转' ? '流转中' : '已承包'
    await appStore.updateFarmland({ ...row, status })
    ElMessage.success(`${action}成功`)
  } catch (e: any) {
    ElMessage.error(e.message || '操作失败')
  }
}

// 建房申请对话框
const buildingDialog = reactive({
  visible: false,
  isEdit: false,
  form: { applicant: '', idCard: '', location: '', area: 0, reason: '', status: '待审批' },
})

function openBuildingDialog(row?: any) {
  if (row) {
    buildingDialog.isEdit = true
    buildingDialog.form = { ...row }
  } else {
    buildingDialog.isEdit = false
    buildingDialog.form = { applicant: '', idCard: '', location: '', area: 0, reason: '', status: '待审批' }
  }
  buildingDialog.visible = true
}

async function saveBuildingApp() {
  try {
    if (buildingDialog.isEdit) {
      await appStore.updateBuildingApp(buildingDialog.form)
      ElMessage.success('更新成功')
    } else {
      await appStore.addBuildingApp(buildingDialog.form)
      ElMessage.success('新增成功')
    }
    buildingDialog.visible = false
  } catch (e: any) {
    ElMessage.error(e.message || '操作失败')
  }
}

async function approveBuilding(row: any, status: string) {
  try {
    await appStore.updateBuildingApp({ ...row, status })
    ElMessage.success(status === '已批准' ? '已批准' : '已驳回')
  } catch (e: any) {
    ElMessage.error(e.message || '操作失败')
  }
}

async function deleteBuildingApp(row: any) {
  try {
    await ElMessageBox.confirm('确认删除该申请？', '提示')
    await appStore.deleteBuildingApp(row.id)
    ElMessage.success('删除成功')
  } catch {}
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
