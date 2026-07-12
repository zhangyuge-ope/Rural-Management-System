<template>
  <div class="page-container">
    <div class="page-header">
      <h2>居民管理</h2>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6" :md="4" v-for="stat in statCards" :key="stat.label">
        <div class="stat-card" :style="{ borderTop: `3px solid ${stat.color}` }">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 搜索栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="searchForm" size="default">
        <el-form-item label="搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="姓名 / 身份证号 / 手机号（多个词条用空格分隔）"
            clearable
            style="width: 420px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 筛选标签 -->
    <div class="filter-tags">
      <el-tag
        v-for="tag in filterTags"
        :key="tag.key"
        :type="activeFilter === tag.key ? 'primary' : 'info'"
        :effect="activeFilter === tag.key ? 'dark' : 'plain'"
        style="cursor: pointer"
        @click="activeFilter = tag.key"
      >
        {{ tag.label }}
      </el-tag>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar">
      <el-button type="primary" @click="openDialog('add')">
        <el-icon><Plus /></el-icon>新增
      </el-button>

      <el-button @click="openDialog('death')" type="danger" plain>
        <el-icon><Remove /></el-icon>死亡
      </el-button>
      <el-button @click="openDialog('moveIn')" type="success" plain>
        <el-icon><Upload /></el-icon>迁入
      </el-button>
      <el-button @click="openDialog('moveOut')" type="warning" plain>
        <el-icon><Download /></el-icon>迁出
      </el-button>
      <el-button @click="exportData" :icon="Download">导出</el-button>
    </div>

    <!-- 表格 -->
    <el-table :data="filteredData" stripe border v-loading="loading" style="width: 100%">
      <el-table-column prop="naturalGroup" label="自然组" width="100" />
      <el-table-column prop="name" label="姓名" width="100" />
      <el-table-column prop="idCard" label="身份证号" width="180" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="relationToHead" label="与户主关系" width="100" />
      <el-table-column prop="gender" label="性别" width="60" />
      <el-table-column prop="age" label="年龄" width="60" />
      <el-table-column label="标签" min-width="200">
        <template #default="{ row }">
          <el-tag v-if="row.isPartyMember" size="small" type="danger" style="margin: 2px">党员</el-tag>
          <el-tag v-if="row.isDibao" size="small" type="warning" style="margin: 2px">低保</el-tag>
          <el-tag v-if="row.isWubao" size="small" type="warning" style="margin: 2px">五保</el-tag>
          <el-tag v-if="row.isDisabled" size="small" type="info" style="margin: 2px">残疾</el-tag>
          <el-tag v-if="row.isElderly" size="small" style="margin: 2px">老年</el-tag>
          <el-tag v-if="row.isVeteran" size="small" type="success" style="margin: 2px">退役</el-tag>
          <el-tag v-if="row.isMonitored" size="small" type="danger" style="margin: 2px">监测</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === '正常' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog('edit', row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div style="margin-top: 16px; display: flex; justify-content: flex-end">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="filteredData.length"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next"
        @size-change="currentPage = 1"
      />
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="自然组" prop="naturalGroup">
              <el-select v-model="form.naturalGroup" style="width: 100%">
                <el-option v-for="g in appStore.groups" :key="g" :label="g" :value="g" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="form.idCard" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="form.gender">
                <el-radio value="男">男</el-radio>
                <el-radio value="女">女</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出生日期" prop="birthDate">
              <el-date-picker v-model="form.birthDate" type="date" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="与户主关系" prop="relationToHead">
              <el-select v-model="form.relationToHead" style="width: 100%">
                <el-option label="户主" value="户主" />
                <el-option label="配偶" value="配偶" />
                <el-option label="子女" value="子女" />
                <el-option label="父母" value="父母" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="政治面貌" prop="politicalStatus">
              <el-select v-model="form.politicalStatus" style="width: 100%">
                <el-option label="群众" value="群众" />
                <el-option label="党员" value="党员" />
                <el-option label="团员" value="团员" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider>标签设置</el-divider>
        <el-checkbox-group v-model="form.tags">
          <el-checkbox label="isPartyMember" value="isPartyMember">党员</el-checkbox>
          <el-checkbox label="isDibao" value="isDibao">低保</el-checkbox>
          <el-checkbox label="isWubao" value="isWubao">五保</el-checkbox>
          <el-checkbox label="isDisabled" value="isDisabled">残疾</el-checkbox>
          <el-checkbox label="isVeteran" value="isVeteran">退役</el-checkbox>
          <el-checkbox label="isMonitored" value="isMonitored">监测</el-checkbox>
          <el-checkbox label="isMigrantWorker" value="isMigrantWorker">外出务工</el-checkbox>
          <el-checkbox label="isStudent" value="isStudent">在校学生</el-checkbox>
        </el-checkbox-group>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { Plus, Download, Search } from '@element-plus/icons-vue'

import { ElMessage, ElMessageBox } from 'element-plus'
import { useAppStore } from '@/stores/app'
import { exportToExcel } from '@/utils'
import type { FormInstance, FormRules } from 'element-plus'
import type { Resident } from '@/types'

const appStore = useAppStore()
const formRef = ref<FormInstance>()
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const activeFilter = ref('all')
const dialogVisible = ref(false)
const dialogType = ref<'add' | 'edit'>('add')
const editingId = ref<number | null>(null)

const searchForm = reactive({
  keyword: '',
})

function handleSearch() {
  appStore.searchKeyword = searchForm.keyword
  currentPage.value = 1
  appStore.loadResidents()
}

function resetSearch() {
  searchForm.keyword = ''
  appStore.searchKeyword = ''
  currentPage.value = 1
  appStore.loadResidents()
}



const filterTags = [
  { key: 'all', label: '全部' },
  { key: 'isPartyMember', label: '党员' },
  { key: 'isDibao', label: '低保' },
  { key: 'isWubao', label: '五保' },
  { key: 'isDisabled', label: '残疾' },
  { key: 'isElderly', label: '老年' },
  { key: 'isVeteran', label: '退役' },
  { key: 'isMonitored', label: '监测' },
]

const statCards = computed(() => [
  { label: '总人数', value: appStore.systemOverview.totalPopulation, color: '#409eff' },
  { label: '总户数', value: appStore.systemOverview.totalHouseholds, color: '#67c23a' },
  { label: '男性', value: appStore.systemOverview.maleCount, color: '#409eff' },
  { label: '女性', value: appStore.systemOverview.femaleCount, color: '#e6a23c' },
  { label: '党员', value: appStore.systemOverview.partyMemberCount, color: '#f56c6c' },
  { label: '低保', value: appStore.systemOverview.dibaoCount, color: '#e6a23c' },
  { label: '残疾', value: appStore.systemOverview.disabledCount, color: '#909399' },
  { label: '退役', value: appStore.systemOverview.veteranCount, color: '#67c23a' },
])

const filteredData = computed(() => {
  let data = appStore.residents
  if (activeFilter.value !== 'all') {
    data = data.filter((r: any) => r[activeFilter.value])
  }
  return data
})

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredData.value.slice(start, start + pageSize.value)
})

const dialogTitle = computed(() => dialogType.value === 'add' ? '新增居民' : '编辑居民')

const form = reactive<any>({
  naturalGroup: '',
  name: '',
  idCard: '',
  phone: '',
  gender: '男',
  birthDate: '',
  relationToHead: '其他',
  politicalStatus: '群众',
  tags: [],
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
  naturalGroup: [{ required: true, message: '请选择自然组', trigger: 'change' }],
}

function openDialog(type: string, row?: Resident) {
  if (type === 'add') {
    dialogType.value = 'add'
    editingId.value = null
    resetForm()
    dialogVisible.value = true
  } else if (type === 'edit' && row) {
    dialogType.value = 'edit'
    editingId.value = row.id
    Object.assign(form, {
      naturalGroup: row.naturalGroup,
      name: row.name,
      idCard: row.idCard,
      phone: row.phone,
      gender: row.gender,
      birthDate: row.birthDate,
      relationToHead: row.relationToHead,
      politicalStatus: row.politicalStatus,
      tags: [],
    })
    const tagKeys = ['isPartyMember', 'isDibao', 'isWubao', 'isDisabled', 'isVeteran', 'isMonitored', 'isMigrantWorker', 'isStudent']
    form.tags = tagKeys.filter((k: string) => (row as any)[k])
    dialogVisible.value = true
  } else if (type === 'death') {
    ElMessageBox.prompt('请输入死亡人员姓名或身份证号', '死亡登记', { confirmButtonText: '确定', cancelButtonText: '取消' })
  } else if (type === 'moveIn') {
    ElMessage.success('迁入功能已触发（模拟）')
  } else if (type === 'moveOut') {
    ElMessage.success('迁出功能已触发（模拟）')
  }
}

function resetForm() {
  form.naturalGroup = ''
  form.name = ''
  form.idCard = ''
  form.phone = ''
  form.gender = '男'
  form.birthDate = ''
  form.relationToHead = '其他'
  form.politicalStatus = '群众'
  form.tags = []
}

async function handleSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const resident: any = {
        naturalGroup: form.naturalGroup,
        name: form.name,
        idCard: form.idCard,
        phone: form.phone,
        gender: form.gender,
        birthDate: form.birthDate,
        relationToHead: form.relationToHead,
        politicalStatus: form.politicalStatus,
        isPartyMember: form.tags.includes('isPartyMember'),
        isDibao: form.tags.includes('isDibao'),
        isWubao: form.tags.includes('isWubao'),
        isDisabled: form.tags.includes('isDisabled'),
        isVeteran: form.tags.includes('isVeteran'),
        isMonitored: form.tags.includes('isMonitored'),
        isMigrantWorker: form.tags.includes('isMigrantWorker'),
        isStudent: form.tags.includes('isStudent'),
        status: '正常',
      }
      if (dialogType.value === 'add') {
        await appStore.addResident(resident)
        ElMessage.success('新增成功')
      } else if (editingId.value) {
        resident.id = editingId.value
        await appStore.updateResident(resident)
        ElMessage.success('更新成功')
      }
      dialogVisible.value = false
    } catch (e: any) {
      ElMessage.error(e.message || '操作失败')
    } finally {
      loading.value = false
    }
  })
}

async function handleDelete(row: Resident) {
  try {
    await ElMessageBox.confirm(`确定删除居民 ${row.name} 吗？`, '确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    loading.value = true
    await appStore.deleteResident(row.id)
    ElMessage.success('删除成功')
  } catch {
    // cancelled or error
  } finally {
    loading.value = false
  }
}


function exportData() {
  exportToExcel(filteredData.value, '居民数据')
  ElMessage.success('导出成功')
}
</script>

<style scoped>
.stat-row {
  margin-bottom: 16px;
}

.stat-row .el-col {
  margin-bottom: 12px;
}
</style>
