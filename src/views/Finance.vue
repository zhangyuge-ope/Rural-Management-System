<template>
  <div class="page-container">
    <div class="page-header">
      <h2>财务管理</h2>
      <el-select v-model="activeSection" placeholder="请选择功能" style="width: 200px">
        <el-option v-for="item in sectionOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- 财务收支 -->
    <template v-if="activeSection === 'records'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openRecordDialog()">新增记录</el-button>
        <span class="section-title">财务收支记录</span>
      </div>
      <el-table :data="appStore.financeRecords" stripe border>
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.type === '收入' ? 'success' : 'danger'">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="类别" width="120" />
        <el-table-column prop="amount" label="金额(元)" width="120" />
        <el-table-column prop="description" label="说明" min-width="200" />
        <el-table-column prop="handler" label="经办人" width="100" />
        <el-table-column prop="createdAt" label="日期" width="120" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openRecordDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 集体资产 -->
    <template v-if="activeSection === 'assets'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openAssetDialog()">新增资产</el-button>
        <span class="section-title">集体资产管理</span>
      </div>
      <el-table :data="appStore.collectiveAssets" stripe border>
        <el-table-column prop="assetName" label="资产名称" width="150" />
        <el-table-column prop="category" label="类别" width="100" />
        <el-table-column prop="value" label="价值(元)" width="120" />
        <el-table-column prop="location" label="位置" width="150" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '正常' ? 'success' : 'warning'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="说明" min-width="150" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openAssetDialog(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 财务分析（可视化图表） -->
    <template v-if="activeSection === 'analysis'">
      <div class="section-toolbar">
        <span class="section-title">财务统计分析</span>
        <div style="display:flex;align-items:center;gap:12px">
          <span style="font-size:13px;color:#606266">总收入: <b style="color:#67c23a">¥{{ totalIncome.toLocaleString() }}</b></span>
          <span style="font-size:13px;color:#606266">总支出: <b style="color:#f56c6c">¥{{ totalExpense.toLocaleString() }}</b></span>
          <span style="font-size:13px;color:#606266">净结余: <b :style="{ color: netBalance >= 0 ? '#409eff' : '#f56c6c' }">¥{{ netBalance.toLocaleString() }}</b></span>
        </div>
      </div>
      <el-row :gutter="16">
        <!-- 饼图：收支类别分布 -->
        <el-col :xs="24" :md="12">
          <div class="chart-box">
            <h3>收支类别分布（饼图）</h3>
            <div ref="pieChartRef" style="height: 350px"></div>
          </div>
        </el-col>
        <!-- 柱形图：各类别收入/支出对比 -->
        <el-col :xs="24" :md="12">
          <div class="chart-box">
            <h3>各类别金额对比（柱形图）</h3>
            <div ref="barChartRef" style="height: 350px"></div>
          </div>
        </el-col>
        <!-- 折线图：月度收支趋势 -->
        <el-col :xs="24" :md="12">
          <div class="chart-box">
            <h3>月度收支趋势（折线图）</h3>
            <div ref="lineChartRef" style="height: 350px"></div>
          </div>
        </el-col>
      </el-row>
    </template>

    <!-- 财务收支对话框 -->
    <el-dialog v-model="recordDialog.visible" :title="recordDialog.isEdit ? '编辑记录' : '新增记录'" width="550px">
      <el-form :model="recordDialog.form" label-width="100px">
        <el-form-item label="类型">
          <el-select v-model="recordDialog.form.type" style="width:100%">
            <el-option label="收入" value="收入" />
            <el-option label="支出" value="支出" />
          </el-select>
        </el-form-item>
        <el-form-item label="类别">
          <el-select v-model="recordDialog.form.category" style="width:100%">
            <el-option label="财政拨款" value="财政拨款" />
            <el-option label="集体经营" value="集体经营" />
            <el-option label="土地流转" value="土地流转" />
            <el-option label="公益事业" value="公益事业" />
            <el-option label="办公经费" value="办公经费" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额(元)">
          <el-input-number v-model="recordDialog.form.amount" :min="0" :step="100" style="width:100%" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="recordDialog.form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="经办人">
          <el-input v-model="recordDialog.form.handler" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="recordDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>

    <!-- 集体资产对话框 -->
    <el-dialog v-model="assetDialog.visible" :title="assetDialog.isEdit ? '编辑资产' : '新增资产'" width="550px">
      <el-form :model="assetDialog.form" label-width="100px">
        <el-form-item label="资产名称">
          <el-input v-model="assetDialog.form.assetName" />
        </el-form-item>
        <el-form-item label="类别">
          <el-select v-model="assetDialog.form.category" style="width:100%">
            <el-option label="固定资产" value="固定资产" />
            <el-option label="流动资产" value="流动资产" />
            <el-option label="无形资产" value="无形资产" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="价值(元)">
          <el-input-number v-model="assetDialog.form.value" :min="0" :step="1000" style="width:100%" />
        </el-form-item>
        <el-form-item label="位置">
          <el-input v-model="assetDialog.form.location" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="assetDialog.form.status" style="width:100%">
            <el-option label="正常" value="正常" />
            <el-option label="报废" value="报废" />
            <el-option label="出租" value="出租" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="assetDialog.form.description" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assetDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveAsset">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useAppStore } from '@/stores/app'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'

const appStore = useAppStore()
const activeSection = ref('records')

const sectionOptions = [
  { value: 'records', label: '财务收支' },
  { value: 'assets', label: '集体资产' },
  { value: 'analysis', label: '财务分析' },
]

// ========== 财务分析 - 计算属性 ==========
const totalIncome = computed(() =>
  appStore.financeRecords.filter(r => r.type === '收入').reduce((sum, r) => sum + Number(r.amount), 0)
)
const totalExpense = computed(() =>
  appStore.financeRecords.filter(r => r.type === '支出').reduce((sum, r) => sum + Number(r.amount), 0)
)
const netBalance = computed(() => totalIncome.value - totalExpense.value)

// ========== 图表 refs ==========
const pieChartRef = ref<HTMLElement>()
const barChartRef = ref<HTMLElement>()
const lineChartRef = ref<HTMLElement>()
const charts: echarts.ECharts[] = []

function initAnalysisCharts() {
  const records = appStore.financeRecords

  // 从实际数据中动态提取所有出现过的类别
  const categorySet = new Set<string>()
  records.forEach(r => { if (r.category) categorySet.add(r.category) })
  const allCategories = Array.from(categorySet).sort()

  // ----- 饼图：收支类别分布 -----
  if (pieChartRef.value) {
    const pieChart = echarts.init(pieChartRef.value)
    charts.push(pieChart)
    const pieData = allCategories.map(cat => ({
      name: cat,
      value: records.filter(r => r.category === cat).reduce((s, r) => s + Number(r.amount), 0),
    })).filter(d => d.value > 0)
    pieChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
      legend: { bottom: '0%', type: 'scroll' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: pieData,
      }],
    })
  }

  // ----- 柱形图：各类别收入/支出对比 -----
  if (barChartRef.value) {
    const barChart = echarts.init(barChartRef.value)
    charts.push(barChart)
    const barIncome = allCategories.map(cat =>
      records.filter(r => r.category === cat && r.type === '收入').reduce((s, r) => s + Number(r.amount), 0)
    )
    const barExpense = allCategories.map(cat =>
      records.filter(r => r.category === cat && r.type === '支出').reduce((s, r) => s + Number(r.amount), 0)
    )
    barChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['收入', '支出'], bottom: '0%' },
      xAxis: { type: 'category', data: allCategories, axisLabel: { rotate: 30 } },
      yAxis: { type: 'value' },
      series: [
        {
          name: '收入', type: 'bar', data: barIncome,
          itemStyle: { color: '#67c23a', borderRadius: [4, 4, 0, 0] },
          barGap: '20%',
        },
        {
          name: '支出', type: 'bar', data: barExpense,
          itemStyle: { color: '#f56c6c', borderRadius: [4, 4, 0, 0] },
        },
      ],
    })
  }

  // ----- 折线图：月度收支趋势 -----
  if (lineChartRef.value) {
    const lineChart = echarts.init(lineChartRef.value)
    charts.push(lineChart)
    const monthMap = new Map<string, { income: number; expense: number }>()
    records.forEach(r => {
      const month = (r.date || '').slice(0, 7) || '未知'
      if (!monthMap.has(month)) monthMap.set(month, { income: 0, expense: 0 })
      const entry = monthMap.get(month)!
      if (r.type === '收入') entry.income += Number(r.amount)
      else entry.expense += Number(r.amount)
    })
    const sorted = Array.from(monthMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))
    const months = sorted.map(e => e[0])
    const lineIncomes = sorted.map(e => e[1].income)
    const lineExpenses = sorted.map(e => e[1].expense)
    lineChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['收入', '支出'], bottom: '0%' },
      xAxis: { type: 'category', data: months, axisLabel: { rotate: 45 } },
      yAxis: { type: 'value' },
      series: [
        { name: '收入', type: 'line', data: lineIncomes, smooth: true, lineStyle: { color: '#67c23a' }, itemStyle: { color: '#67c23a' } },
        { name: '支出', type: 'line', data: lineExpenses, smooth: true, lineStyle: { color: '#f56c6c' }, itemStyle: { color: '#f56c6c' } },
      ],
    })
  }
}

function disposeCharts() {
  charts.forEach(c => c.dispose())
  charts.length = 0
}

// 监听切到 analysis 时渲染图表
watch(activeSection, (val) => {
  if (val === 'analysis') {
    nextTick(() => {
      disposeCharts()
      initAnalysisCharts()
    })
  } else {
    disposeCharts()
  }
})

function handleResize() {
  charts.forEach(c => c.resize())
}

onMounted(() => {
  if (activeSection.value === 'analysis') {
    nextTick(initAnalysisCharts)
  }
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  disposeCharts()
})

// 财务收支对话框
const recordDialog = reactive({
  visible: false, isEdit: false,
  form: { type: '收入', category: '财政拨款', amount: 0, description: '', handler: '' },
})
function openRecordDialog(row?: any) {
  if (row) { recordDialog.isEdit = true; recordDialog.form = { ...row } }
  else { recordDialog.isEdit = false; recordDialog.form = { type: '收入', category: '财政拨款', amount: 0, description: '', handler: '' } }
  recordDialog.visible = true
}
async function saveRecord() {
  try {
    if (recordDialog.isEdit) { await appStore.updateFinanceRecord(recordDialog.form); ElMessage.success('更新成功') }
    else { await appStore.addFinanceRecord(recordDialog.form); ElMessage.success('新增成功') }
    recordDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
}
async function deleteRecord(row: any) {
  try { await ElMessageBox.confirm('确认删除？', '提示'); await appStore.deleteFinanceRecord(row.id); ElMessage.success('删除成功') } catch {}
}

// 集体资产对话框
const assetDialog = reactive({
  visible: false, isEdit: false,
  form: { assetName: '', category: '固定资产', value: 0, location: '', status: '正常', description: '' },
})
function openAssetDialog(row?: any) {
  if (row) { assetDialog.isEdit = true; assetDialog.form = { ...row } }
  else { assetDialog.isEdit = false; assetDialog.form = { assetName: '', category: '固定资产', value: 0, location: '', status: '正常', description: '' } }
  assetDialog.visible = true
}
async function saveAsset() {
  try {
    await appStore.addCollectiveAsset(assetDialog.form)
    ElMessage.success(assetDialog.isEdit ? '更新成功' : '新增成功')
    assetDialog.visible = false
  } catch (e: any) { ElMessage.error(e.message || '操作失败') }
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
