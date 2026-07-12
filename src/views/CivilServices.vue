<template>
  <div class="page-container">
    <div class="page-header">
      <h2>民政服务</h2>
      <el-select v-model="activeService" placeholder="请选择服务类型" style="width: 200px" @change="handleServiceChange">
        <el-option v-for="item in serviceOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- 低保管理 -->
    <template v-if="activeService === 'dibao'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增低保</el-button>
        <span class="section-title">低保管理</span>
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
      </el-table>
    </template>

    <!-- 五保管理 -->
    <template v-if="activeService === 'wubao'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增五保</el-button>
        <span class="section-title">五保管理</span>
      </div>
      <el-table :data="filteredServices('五保')" stripe border>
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
        <el-table-column prop="status" label="状态" width="80" />
      </el-table>
    </template>

    <!-- 残疾人管理 -->
    <template v-if="activeService === 'disabled'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增记录</el-button>
        <span class="section-title">残疾人管理</span>
      </div>
      <el-table :data="filteredServices('残疾')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="remark" label="备注" min-width="200" />
        <el-table-column prop="status" label="状态" width="80" />
      </el-table>
    </template>

    <!-- 临时救助 -->
    <template v-if="activeService === 'temp'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增救助</el-button>
        <span class="section-title">临时救助</span>
      </div>
      <el-table :data="filteredServices('临时救助')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="amount" label="金额(元)" width="100" />
        <el-table-column prop="startDate" label="救助日期" width="120" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </template>

    <!-- 丧葬补贴 -->
    <template v-if="activeService === 'funeral'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增补贴</el-button>
        <span class="section-title">丧葬补贴</span>
      </div>
      <el-table :data="filteredServices('丧葬补贴')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="amount" label="金额(元)" width="100" />
        <el-table-column prop="startDate" label="发放日期" width="120" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </template>

    <!-- 退役军人 -->
    <template v-if="activeService === 'veteran'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增记录</el-button>
        <span class="section-title">退役军人管理</span>
      </div>
      <el-table :data="filteredServices('退役军人')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </template>

    <!-- 医保管理 -->
    <template v-if="activeService === 'medical'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增记录</el-button>
        <span class="section-title">医保管理</span>
      </div>
      <el-table :data="filteredServices('医保')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="status" label="参保状态" width="80" />
      </el-table>
    </template>

    <!-- 惠农计划 -->
    <template v-if="activeService === 'agriculture'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增计划</el-button>
        <span class="section-title">惠农计划</span>
      </div>
      <el-table :data="filteredServices('惠农')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="amount" label="补贴金额(元)" width="120" />
        <el-table-column prop="startDate" label="发放日期" width="120" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </template>

    <!-- 雨露计划 -->
    <template v-if="activeService === 'education'">
      <div class="section-toolbar">
        <el-button type="primary" @click="showAddDialog = true">新增计划</el-button>
        <span class="section-title">雨露计划</span>
      </div>
      <el-table :data="filteredServices('雨露')" stripe border>
        <el-table-column prop="residentName" label="姓名" width="100" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="amount" label="补贴金额(元)" width="120" />
        <el-table-column prop="remark" label="备注" min-width="200" />
      </el-table>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const activeService = ref('dibao')
const showAddDialog = ref(false)

const serviceOptions = [
  { value: 'dibao', label: '低保管理' },
  { value: 'wubao', label: '五保管理' },
  { value: 'disabled', label: '残疾人管理' },
  { value: 'temp', label: '临时救助' },
  { value: 'funeral', label: '丧葬补贴' },
  { value: 'veteran', label: '退役军人' },
  { value: 'medical', label: '医保管理' },
  { value: 'agriculture', label: '惠农计划' },
  { value: 'education', label: '雨露计划' },
]

function filteredServices(type: string) {
  return appStore.civilServices.filter(s => {
    try {
      const types = JSON.parse(s.serviceType)
      return Array.isArray(types) && types.includes(type)
    } catch {
      return s.serviceType === type
    }
  })
}

function isExpiring(date?: string): boolean {
  if (!date) return false
  const days = (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  return days >= 0 && days <= 30
}

function handleServiceChange(val: string) {
  activeService.value = val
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
