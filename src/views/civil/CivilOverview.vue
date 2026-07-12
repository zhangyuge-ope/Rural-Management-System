<template>
  <div class="page-container">
    <div class="page-header">
      <h2>民政服务总览</h2>
      <div class="header-actions">
        <el-select v-model="filterType" placeholder="按服务类型筛选" clearable style="width: 160px" @change="handleFilterChange">
          <el-option v-for="item in serviceTypes" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="按状态筛选" clearable style="width: 130px" @change="handleFilterChange">
          <el-option label="享受中" value="享受中" />
          <el-option label="已停止" value="已停止" />
          <el-option label="待审核" value="待审核" />
        </el-select>
        <el-input v-model="searchKeyword" placeholder="搜索姓名/身份证号" clearable style="width: 200px" @input="handleSearch">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button size="default" @click="resetFilters">
          <el-icon><Refresh /></el-icon>重置
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-cards">
      <el-col :xs="12" :sm="8" :md="6" :lg="4" v-for="stat in statistics" :key="stat.label">
        <el-card shadow="hover" class="stat-card" :class="{ active: filterType === stat.type }" @click="filterByType(stat.type)">
          <div class="stat-value">{{ stat.count }}</div>
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-icon">
            <el-icon :size="28" :color="stat.color"><component :is="stat.icon" /></el-icon>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 到期提醒 -->
    <el-alert
      v-if="expiringItems.length > 0"
      :title="`有 ${expiringItems.length} 项服务即将到期（30天内），请及时处理`"
      type="warning"
      show-icon
      :closable="false"
      class="expiring-alert"
    />

    <!-- 统一数据表格 -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span>{{ currentTitle }}（共 {{ filteredData.length }} 条）</span>
          <div class="card-actions">
            <el-button type="primary" size="small" @click="showAddDialog = true">
              <el-icon><Plus /></el-icon>新增
            </el-button>
            <el-button size="small" @click="exportData">
              <el-icon><Download /></el-icon>导出
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="pagedData" stripe border @sort-change="handleSortChange">
        <el-table-column prop="residentName" label="姓名" width="100" sortable="custom" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="serviceType" label="服务类型" width="180">
          <template #default="{ row }">
            <el-tag v-for="t in parseServiceTypes(row.serviceType)" :key="t" :type="getServiceTagType(t)" size="small" style="margin-right: 4px; margin-bottom: 2px">
              {{ t }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额(元)" width="100" sortable="custom">
          <template #default="{ row }">{{ row.amount ?? '-' }}</template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="120" sortable="custom" />
        <el-table-column prop="endDate" label="到期日期" width="120" sortable="custom">
          <template #default="{ row }">
            <span v-if="isExpiring(row.endDate)" style="color: #f56c6c; font-weight: bold">
              {{ row.endDate }} ⚠
            </span>
            <span v-else>{{ row.endDate || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === '享受中' ? 'success' : row.status === '待审核' ? 'warning' : 'danger'" size="small">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="160" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="editItem(row)">编辑</el-button>
            <el-button text type="danger" size="small" @click="deleteItem(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="filteredData.length"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="currentPage = 1"
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="showAddDialog" :title="editingItem ? '编辑服务记录' : '新增服务记录'" width="600px">
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-form-item label="居民姓名" prop="residentName">
          <el-select v-model="formData.residentName" filterable placeholder="请选择居民" style="width: 100%">
            <el-option v-for="r in residents" :key="r.id" :label="r.name" :value="r.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务类型" prop="serviceType">
          <el-select v-model="formData.serviceType" multiple placeholder="请选择服务类型（可多选）" style="width: 100%">
            <el-option v-for="t in serviceTypes" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额(元)" prop="amount">
          <el-input-number v-model="formData.amount" :min="0" :step="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="开始日期" prop="startDate">
          <el-date-picker v-model="formData.startDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="到期日期" prop="endDate">
          <el-date-picker v-model="formData.endDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="享受中" value="享受中" />
            <el-option label="已停止" value="已停止" />
            <el-option label="待审核" value="待审核" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { CivilService } from '@/types'
import { parseServiceTypes, stringifyServiceTypes } from '@/types'

const appStore = useAppStore()

const filterType = ref('')
const filterStatus = ref('')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const sortField = ref('')
const sortOrder = ref<'asc' | 'desc'>('asc')
const showAddDialog = ref(false)
const editingItem = ref<CivilService | null>(null)
const formRef = ref<any>(null)

const serviceTypes = [
  { value: '低保', label: '低保管理', color: '#409eff', icon: 'Coin' },
  { value: '五保', label: '五保管理', color: '#67c23a', icon: 'Coin' },
  { value: '残疾', label: '残疾人管理', color: '#e6a23c', icon: 'User' },
  { value: '临时救助', label: '临时救助', color: '#f56c6c', icon: 'WarningFilled' },
  { value: '丧葬补贴', label: '丧葬补贴', color: '#909399', icon: 'Remove' },
  { value: '退役军人', label: '退役军人', color: '#409eff', icon: 'UserFilled' },
  { value: '医保', label: '医保管理', color: '#67c23a', icon: 'Medical' },
  { value: '惠农计划', label: '惠农计划', color: '#e6a23c', icon: 'Sunny' },
  { value: '雨露计划', label: '雨露计划', color: '#409eff', icon: 'Reading' },
]

/** 判断一条记录是否包含指定服务类型 */
function recordHasType(record: CivilService, type: string): boolean {
  const types = parseServiceTypes(record.serviceType)
  return types.includes(type)
}

const statistics = computed(() => {
  const all = appStore.civilServices
  return [
    { type: '', label: '全部服务', count: all.length, color: '#409eff', icon: 'HelpFilled' },
    ...serviceTypes.map(t => ({
      type: t.value,
      label: t.label,
      count: all.filter(s => recordHasType(s, t.value)).length,
      color: t.color,
      icon: t.icon,
    })),
  ]
})

const filteredData = computed(() => {
  let data = appStore.civilServices
  if (filterType.value) {
    data = data.filter(s => recordHasType(s, filterType.value))
  }
  if (filterStatus.value) {
    data = data.filter(s => s.status === filterStatus.value)
  }
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    data = data.filter(s =>
      s.residentName.includes(kw) || s.idCard.includes(kw)
    )
  }
  // Sort
  if (sortField.value) {
    data = [...data].sort((a: any, b: any) => {
      const va = a[sortField.value] ?? ''
      const vb = b[sortField.value] ?? ''
      if (sortOrder.value === 'asc') return va > vb ? 1 : -1
      return va < vb ? 1 : -1
    })
  }
  return data
})

const pagedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

const currentTitle = computed(() => {
  if (filterType.value) {
    return serviceTypes.find(t => t.value === filterType.value)?.label || '民政服务'
  }
  return '全部民政服务'
})

const expiringItems = computed(() => {
  return appStore.civilServices.filter(s => isExpiring(s.endDate))
})

const residents = computed(() => appStore.residents)

const formData = ref<{
  residentName: string
  serviceType: string[]
  amount: number
  startDate: string
  endDate: string
  status: string
  remark: string
}>({
  residentName: '',
  serviceType: [],
  amount: 0,
  startDate: '',
  endDate: '',
  status: '享受中',
  remark: '',
})

const formRules = {
  residentName: [{ required: true, message: '请选择居民', trigger: 'change' }],
  serviceType: [{ required: true, message: '请选择至少一个服务类型', trigger: 'change' }],
}

function filterByType(type: string) {
  filterType.value = filterType.value === type ? '' : type
  currentPage.value = 1
}

function handleFilterChange() {
  currentPage.value = 1
}

function handleSearch() {
  currentPage.value = 1
}

function resetFilters() {
  filterType.value = ''
  filterStatus.value = ''
  searchKeyword.value = ''
  currentPage.value = 1
}

function handleSortChange({ prop, order }: any) {
  sortField.value = prop || ''
  sortOrder.value = order === 'ascending' ? 'asc' : 'desc'
}

function isExpiring(date?: string): boolean {
  if (!date) return false
  const days = (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 30
}

function getServiceTagType(type: string): string {
  const map: Record<string, string> = {
    '低保': 'primary',
    '五保': 'success',
    '残疾': 'warning',
    '临时救助': 'danger',
    '丧葬补贴': 'info',
    '退役军人': 'primary',
    '医保': 'success',
    '惠农计划': 'warning',
    '雨露计划': '',
  }
  return map[type] || ''
}

function editItem(row: CivilService) {
  editingItem.value = row
  formData.value = {
    residentName: row.residentName,
    serviceType: parseServiceTypes(row.serviceType),
    amount: row.amount ?? 0,
    startDate: row.startDate,
    endDate: row.endDate ?? '',
    status: row.status,
    remark: row.remark ?? '',
  }
  showAddDialog.value = true
}

function deleteItem(row: CivilService) {
  const types = parseServiceTypes(row.serviceType).join('、')
  ElMessageBox.confirm(`确定删除 ${row.residentName} 的 [${types}] 记录吗？`, '确认删除', {
    type: 'warning',
  }).then(() => {
    appStore.deleteCivilService(row.id)
    ElMessage.success('删除成功')
  }).catch(() => {})
}

function submitForm() {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) return
    const payload: Partial<CivilService> = {
      residentName: formData.value.residentName,
      serviceType: stringifyServiceTypes(formData.value.serviceType),
      amount: formData.value.amount,
      startDate: formData.value.startDate,
      endDate: formData.value.endDate || undefined,
      status: formData.value.status as CivilService['status'],
      remark: formData.value.remark,
    }
    if (editingItem.value) {
      appStore.updateCivilService({ ...editingItem.value, ...payload } as CivilService)
      ElMessage.success('更新成功')
    } else {
      appStore.addCivilService({
        ...payload,
        id: Date.now(),
        residentId: 0,
        idCard: '',
      } as CivilService)
      ElMessage.success('新增成功')
    }
    showAddDialog.value = false
    editingItem.value = null
    formData.value = { residentName: '', serviceType: [], amount: 0, startDate: '', endDate: '', status: '享受中', remark: '' }
  })
}

function exportData() {
  const { exportToExcel } = (window as any).__rural_utils || {}
  if (exportToExcel) {
    exportToExcel(filteredData.value, `民政服务_${new Date().toISOString().slice(0, 10)}`)
  } else {
    ElMessage.info('导出功能已准备')
  }
}

onMounted(() => {
  // 初始化
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.stat-cards {
  margin-bottom: 16px;
}

.stat-card {
  margin-bottom: 16px;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.stat-card.active {
  border: 2px solid #409eff;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.stat-icon {
  position: absolute;
  right: 16px;
  top: 16px;
  opacity: 0.6;
}

.expiring-alert {
  margin-bottom: 16px;
}

.table-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-actions {
  display: flex;
  gap: 8px;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
