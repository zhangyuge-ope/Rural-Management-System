<template>
  <div class="page-container">
    <div class="page-header">
      <h2>综治工作</h2>
      <el-select v-model="activeSection" placeholder="请选择功能" style="width: 200px">
        <el-option v-for="item in sectionOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- 调解管理 -->
    <template v-if="activeSection === 'mediation'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openMediationDialog()">新增调解</el-button>
        <span class="section-title">矛盾纠纷调解</span>
      </div>
      <el-table :data="appStore.mediations" stripe border>
        <el-table-column prop="caseNo" label="案号" width="120" />
        <el-table-column prop="parties" label="当事人" width="120" />
        <el-table-column prop="mediator" label="调解人" width="100" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="description" label="简要情况" min-width="150" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '已化解' ? 'success' : row.status === '调解中' ? 'warning' : 'info'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openMediationDialog(row)">编辑</el-button>
            <el-button v-if="row.status !== '已化解'" size="small" type="success" @click="resolveMediation(row)">化解</el-button>
            <el-button size="small" type="danger" @click="deleteMediation(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 信访管理 -->
    <template v-if="activeSection === 'petition'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openPetitionDialog()">新增信访</el-button>
        <span class="section-title">信访管理</span>
      </div>
      <el-table :data="appStore.petitions" stripe border>
        <el-table-column prop="petitioner" label="信访人" width="100" />
        <el-table-column prop="content" label="信访内容" min-width="200" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '已办结' ? 'success' : 'warning'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="办理结果" min-width="150" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openPetitionDialog(row)">编辑</el-button>
            <el-button v-if="row.status !== '已办结'" size="small" type="success" @click="resolvePetition(row)">办结</el-button>
            <el-button size="small" type="danger" @click="deletePetition(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 重点人员 -->
    <template v-if="activeSection === 'keyPerson'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openKeyPersonDialog()">新增人员</el-button>
        <span class="section-title">重点人员管理</span>
      </div>
      <el-table :data="appStore.keyPersons" stripe border>
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="type" label="人员类型" width="120" />
        <el-table-column prop="risk" label="风险等级" width="80">
          <template #default="{ row }">
            <el-tag :type="row.risk === '高' ? 'danger' : row.risk === '中' ? 'warning' : 'success'">{{ row.risk }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="情况说明" min-width="200" />
        <el-table-column prop="controller" label="管控责任人" width="120" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openKeyPersonDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteKeyPerson(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 网格管理 -->
    <template v-if="activeSection === 'grid'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openGridDialog()">新增网格</el-button>
        <span class="section-title">网格化管理</span>
      </div>
      <el-table :data="appStore.grids" stripe border>
        <el-table-column prop="gridName" label="网格名称" width="120" />
        <el-table-column prop="gridLeader" label="网格长" width="100" />
        <el-table-column prop="memberCount" label="成员数" width="80" />
        <el-table-column prop="householdCount" label="户数" width="80" />
        <el-table-column prop="area" label="管辖面积" width="100" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openGridDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteGrid(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 调解对话框 -->
    <el-dialog v-model="mediationDialog.visible" :title="mediationDialog.isEdit ? '编辑调解' : '新增调解'" width="550px">
      <el-form :model="mediationDialog.form" label-width="100px">
        <el-form-item label="案号">
          <el-input v-model="mediationDialog.form.caseNo" />
        </el-form-item>
        <el-form-item label="当事人">
          <el-input v-model="mediationDialog.form.parties" />
        </el-form-item>
        <el-form-item label="调解人">
          <el-input v-model="mediationDialog.form.mediator" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="mediationDialog.form.type" style="width:100%">
            <el-option label="邻里纠纷" value="邻里纠纷" />
            <el-option label="土地纠纷" value="土地纠纷" />
            <el-option label="家庭纠纷" value="家庭纠纷" />
            <el-option label="合同纠纷" value="合同纠纷" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="简要情况">
          <el-input v-model="mediationDialog.form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="mediationDialog.form.status" style="width:100%">
            <el-option label="待调解" value="待调解" />
            <el-option label="调解中" value="调解中" />
            <el-option label="已化解" value="已化解" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mediationDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveMediation">保存</el-button>
      </template>
    </el-dialog>

    <!-- 信访对话框 -->
    <el-dialog v-model="petitionDialog.visible" :title="petitionDialog.isEdit ? '编辑信访' : '新增信访'" width="550px">
      <el-form :model="petitionDialog.form" label-width="100px">
        <el-form-item label="信访人">
          <el-input v-model="petitionDialog.form.petitioner" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="petitionDialog.form.idCard" />
        </el-form-item>
        <el-form-item label="信访内容">
          <el-input v-model="petitionDialog.form.content" type="textarea" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="petitionDialog.form.status" style="width:100%">
            <el-option label="待处理" value="待处理" />
            <el-option label="处理中" value="处理中" />
            <el-option label="已办结" value="已办结" />
          </el-select>
        </el-form-item>
        <el-form-item label="办理结果">
          <el-input v-model="petitionDialog.form.result" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="petitionDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="savePetition">保存</el-button>
      </template>
    </el-dialog>

    <!-- 重点人员对话框 -->
    <el-dialog v-model="keyPersonDialog.visible" :title="keyPersonDialog.isEdit ? '编辑人员' : '新增人员'" width="500px">
      <el-form :model="keyPersonDialog.form" label-width="100px">
        <el-form-item label="姓名">
          <el-input v-model="keyPersonDialog.form.name" />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input v-model="keyPersonDialog.form.idCard" />
        </el-form-item>
        <el-form-item label="人员类型">
          <el-select v-model="keyPersonDialog.form.type" style="width:100%">
            <el-option label="刑满释放" value="刑满释放" />
            <el-option label="社区矫正" value="社区矫正" />
            <el-option label="严重精神障碍" value="严重精神障碍" />
            <el-option label="吸毒人员" value="吸毒人员" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="风险等级">
          <el-select v-model="keyPersonDialog.form.risk" style="width:100%">
            <el-option label="高" value="高" />
            <el-option label="中" value="中" />
            <el-option label="低" value="低" />
          </el-select>
        </el-form-item>
        <el-form-item label="情况说明">
          <el-input v-model="keyPersonDialog.form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="管控责任人">
          <el-input v-model="keyPersonDialog.form.controller" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="keyPersonDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveKeyPerson">保存</el-button>
      </template>
    </el-dialog>

    <!-- 网格对话框 -->
    <el-dialog v-model="gridDialog.visible" :title="gridDialog.isEdit ? '编辑网格' : '新增网格'" width="500px">
      <el-form :model="gridDialog.form" label-width="100px">
        <el-form-item label="网格名称">
          <el-input v-model="gridDialog.form.gridName" />
        </el-form-item>
        <el-form-item label="网格长">
          <el-input v-model="gridDialog.form.gridLeader" />
        </el-form-item>
        <el-form-item label="成员数">
          <el-input-number v-model="gridDialog.form.memberCount" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="户数">
          <el-input-number v-model="gridDialog.form.householdCount" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="管辖面积">
          <el-input v-model="gridDialog.form.area" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="gridDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveGrid">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'

const appStore = useAppStore()
const activeSection = ref('mediation')

const sectionOptions = [
  { value: 'mediation', label: '矛盾纠纷调解' },
  { value: 'petition', label: '信访管理' },
  { value: 'keyPerson', label: '重点人员管理' },
  { value: 'grid', label: '网格化管理' },
]

// 调解对话框
const mediationDialog = reactive({
  visible: false, isEdit: false,
  form: { caseNo: '', parties: '', mediator: '', type: '邻里纠纷', description: '', status: '待调解' },
})
function openMediationDialog(row?: any) {
  if (row) { mediationDialog.isEdit = true; mediationDialog.form = { ...row } }
  else { mediationDialog.isEdit = false; mediationDialog.form = { caseNo: '', parties: '', mediator: '', type: '邻里纠纷', description: '', status: '待调解' } }
  mediationDialog.visible = true
}
async function saveMediation() {
  try {
    if (mediationDialog.isEdit) { await appStore.updateMediation(mediationDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addMediation(mediationDialog.form); ElMessage.success('新增成功') }
    mediationDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function resolveMediation(row: any) {
  try { await appStore.updateMediation({ ...row, status: '已化解' }); ElMessage.success('已化解') }
  catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function deleteMediation(row: any) {
  try { await ElMessageBox.confirm('确认删除？', '提示'); await appStore.deleteMediation(row.id); ElMessage.success('删除成功') } catch {}
}

// 信访对话框
const petitionDialog = reactive({
  visible: false, isEdit: false,
  form: { petitioner: '', idCard: '', content: '', status: '待处理', result: '' },
})
function openPetitionDialog(row?: any) {
  if (row) { petitionDialog.isEdit = true; petitionDialog.form = { ...row } }
  else { petitionDialog.isEdit = false; petitionDialog.form = { petitioner: '', idCard: '', content: '', status: '待处理', result: '' } }
  petitionDialog.visible = true
}
async function savePetition() {
  try {
    if (petitionDialog.isEdit) { await appStore.updatePetition(petitionDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addPetition(petitionDialog.form); ElMessage.success('新增成功') }
    petitionDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function resolvePetition(row: any) {
  try { await appStore.updatePetition({ ...row, status: '已办结', result: '已办结' }); ElMessage.success('已办结') }
  catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function deletePetition(row: any) {
  try { await ElMessageBox.confirm('确认删除？', '提示'); await appStore.deletePetition(row.id); ElMessage.success('删除成功') } catch {}
}

// 重点人员对话框
const keyPersonDialog = reactive({
  visible: false, isEdit: false,
  form: { name: '', idCard: '', type: '刑满释放', risk: '低', description: '', controller: '' },
})
function openKeyPersonDialog(row?: any) {
  if (row) { keyPersonDialog.isEdit = true; keyPersonDialog.form = { ...row } }
  else { keyPersonDialog.isEdit = false; keyPersonDialog.form = { name: '', idCard: '', type: '刑满释放', risk: '低', description: '', controller: '' } }
  keyPersonDialog.visible = true
}
async function saveKeyPerson() {
  try {
    if (keyPersonDialog.isEdit) { await appStore.updateKeyPerson(keyPersonDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addKeyPerson(keyPersonDialog.form); ElMessage.success('新增成功') }
    keyPersonDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function deleteKeyPerson(row: any) {
  try { await ElMessageBox.confirm('确认删除？', '提示'); await appStore.deleteKeyPerson(row.id); ElMessage.success('删除成功') } catch {}
}

// 网格对话框
const gridDialog = reactive({
  visible: false, isEdit: false,
  form: { gridName: '', gridLeader: '', memberCount: 0, householdCount: 0, area: '' },
})
function openGridDialog(row?: any) {
  if (row) { gridDialog.isEdit = true; gridDialog.form = { ...row } }
  else { gridDialog.isEdit = false; gridDialog.form = { gridName: '', gridLeader: '', memberCount: 0, householdCount: 0, area: '' } }
  gridDialog.visible = true
}
async function saveGrid() {
  try {
    if (gridDialog.isEdit) { await appStore.updateGrid(gridDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addGrid(gridDialog.form); ElMessage.success('新增成功') }
    gridDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function deleteGrid(row: any) {
  try { await ElMessageBox.confirm('确认删除？', '提示'); await appStore.deleteGrid(row.id); ElMessage.success('删除成功') } catch {}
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
