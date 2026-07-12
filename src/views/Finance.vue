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
      <!-- 汇总卡片 -->
      <el-row :gutter="16" style="margin-bottom: 16px">
        <el-col :xs="24" :sm="8">
          <div class="stat-card stat-card-income" @click="activeSection = 'analysis'">
            <div class="stat-card-icon">💰</div>
            <div class="stat-card-body">
              <div class="stat-card-label">总收入</div>
              <div class="stat-card-value income">¥{{ totalIncome.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="8">
          <div class="stat-card stat-card-expense" @click="activeSection = 'analysis'">
            <div class="stat-card-icon">📉</div>
            <div class="stat-card-body">
              <div class="stat-card-label">总支出</div>
              <div class="stat-card-value expense">¥{{ totalExpense.toLocaleString() }}</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="8">
          <div class="stat-card stat-card-balance" @click="activeSection = 'analysis'">
            <div class="stat-card-icon">📊</div>
            <div class="stat-card-body">
              <div class="stat-card-label">净结余</div>
              <div class="stat-card-value" :class="netBalance >= 0 ? 'balance-positive' : 'balance-negative'">
                ¥{{ netBalance.toLocaleString() }}
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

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
        <!-- 仪表盘图：收支健康度 -->
        <el-col :xs="24" :sm="12" :md="6">
          <div class="chart-box">
            <h3>收支健康度</h3>
            <div ref="gaugeHealthRef" style="height: 300px"></div>
          </div>
        </el-col>
        <!-- 仪表盘图：结余率 -->
        <el-col :xs="24" :sm="12" :md="6">
          <div class="chart-box">
            <h3>结余率</h3>
            <div ref="gaugeBalanceRef" style="height: 300px"></div>
          </div>
        </el-col>
      </el-row>
    </template>

    <!-- 可视化表格 -->
    <template v-if="activeSection === 'visualTable'">
      <div class="section-toolbar">
        <span class="section-title">分类汇总表格</span>
        <div style="display:flex;align-items:center;gap:16px">
          <el-radio-group v-model="visualGroupBy" size="small">
            <el-radio-button value="category">按类别</el-radio-button>
            <el-radio-button value="month">按月份</el-radio-button>
          </el-radio-group>
          <el-tag size="small" type="success">收入 ¥{{ totalIncome.toLocaleString() }}</el-tag>
          <el-tag size="small" type="danger">支出 ¥{{ totalExpense.toLocaleString() }}</el-tag>
          <el-tag size="small" :type="netBalance >= 0 ? 'primary' : 'danger'">结余 ¥{{ netBalance.toLocaleString() }}</el-tag>
        </div>
      </div>
      <el-table :data="visualTableData" stripe border :row-class-name="visualRowClass" show-summary :summary-method="visualSummary">
        <el-table-column prop="label" :label="visualGroupBy === 'category' ? '类别' : '月份'" width="140" fixed />
        <el-table-column prop="income" label="收入(元)" width="160" sortable align="right">
          <template #default="{ row }">
            <span :class="row.income > 0 ? 'amount-income' : ''" :style="{ fontWeight: row.income > 0 ? '600' : 'normal' }">
              {{ row.income.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="expense" label="支出(元)" width="160" sortable align="right">
          <template #default="{ row }">
            <span :class="row.expense > 0 ? 'amount-expense' : ''" :style="{ fontWeight: row.expense > 0 ? '600' : 'normal' }">
              {{ row.expense.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="balance" label="净额(元)" width="160" align="right">
          <template #default="{ row }">
            <span
              :style="{
                fontWeight: '600',
                color: row.balance > 0 ? '#67c23a' : row.balance < 0 ? '#f56c6c' : '#909399'
              }"
            >
              {{ row.balance >= 0 ? '+' : '' }}{{ row.balance.toLocaleString() }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="ratio" label="占总收支比" width="130" align="center">
          <template #default="{ row }">
            <div class="ratio-bar-wrapper">
              <div class="ratio-bar-bg">
                <div
                  class="ratio-bar-fill"
                  :style="{ width: row.ratioPercent + '%', backgroundColor: row.balance >= 0 ? '#67c23a' : '#f56c6c' }"
                ></div>
              </div>
              <span class="ratio-text">{{ row.ratioPercent.toFixed(1) }}%</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="count" label="记录数" width="90" align="center" />
        <el-table-column label="收支比" width="130" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.incomeRatio"
              :color="'#67c23a'"
              :stroke-width="8"
              :show-text="false"
              style="width: 80px; display: inline-block; vertical-align: middle;"
            />
            <span style="margin-left: 6px; font-size: 12px; color: #909399;">{{ row.incomeRatio }}%</span>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 16px; display: flex; gap: 12px; flex-wrap: wrap;">
        <el-card v-for="item in visualSummaryCards" :key="item.label" shadow="hover" :body-style="{ padding: '16px 20px' }">
          <div style="display:flex;align-items:center;gap:10px">
            <div :style="{ width:'10px',height:'10px',borderRadius:'50%',backgroundColor:item.color,flexShrink:0 }"></div>
            <span style="font-size:13px;color:#606266">{{ item.label }}</span>
            <b :style="{ color: item.color, fontSize: '16px' }">¥{{ item.value.toLocaleString() }}</b>
          </div>
        </el-card>
      </div>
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
  { value: 'visualTable', label: '可视化表格' },
]

// ========== 财务分析 - 计算属性 ==========
const totalIncome = computed(() =>
  appStore.financeRecords.filter(r => r.type === '收入').reduce((sum, r) => sum + Number(r.amount), 0)
)
const totalExpense = computed(() =>
  appStore.financeRecords.filter(r => r.type === '支出').reduce((sum, r) => sum + Number(r.amount), 0)
)
const netBalance = computed(() => totalIncome.value - totalExpense.value)

// ========== 可视化表格 ==========
const visualGroupBy = ref<'category' | 'month'>('category')

interface VisualRow {
  label: string
  income: number
  expense: number
  balance: number
  ratio: number
  ratioPercent: number
  incomeRatio: number
  count: number
}

const visualTableData = computed<VisualRow[]>(() => {
  const records = appStore.financeRecords
  const groupMap = new Map<string, { income: number; expense: number; count: number }>()

  records.forEach(r => {
    const key = visualGroupBy.value === 'category'
      ? (r.category || '未知')
      : ((r.date || '').slice(0, 7) || '未知')
    if (!groupMap.has(key)) groupMap.set(key, { income: 0, expense: 0, count: 0 })
    const entry = groupMap.get(key)!
    if (r.type === '收入') entry.income += Number(r.amount)
    else entry.expense += Number(r.amount)
    entry.count++
  })

  const totalAmount = totalIncome.value + totalExpense.value

  const rows: VisualRow[] = Array.from(groupMap.entries()).map(([label, v]) => {
    const balance = v.income - v.expense
    const ratio = totalAmount > 0 ? (v.income + v.expense) / totalAmount : 0
    const incomeRatio = (v.income + v.expense) > 0 ? Math.round((v.income / (v.income + v.expense)) * 100) : 0
    return {
      label,
      income: v.income,
      expense: v.expense,
      balance,
      ratio,
      ratioPercent: ratio * 100,
      incomeRatio,
      count: v.count,
    }
  })

  // 按净额降序排列
  rows.sort((a, b) => b.balance - a.balance)
  return rows
})

function visualRowClass({ row }: { row: VisualRow }) {
  if (row.balance > 10000) return 'visual-row-profit'
  if (row.balance < -10000) return 'visual-row-loss'
  return ''
}

function visualSummary({ columns, data }: { columns: any[]; data: VisualRow[] }) {
  const totalIncome = data.reduce((s, r) => s + r.income, 0)
  const totalExpense = data.reduce((s, r) => s + r.expense, 0)
  const totalBalance = totalIncome - totalExpense
  const totalCount = data.reduce((s, r) => s + r.count, 0)
  const totalAmount = totalIncome + totalExpense
  return columns.map((col: any, i: number) => {
    if (i === 0) return '合计'
    if (col.property === 'income') return totalIncome.toLocaleString()
    if (col.property === 'expense') return totalExpense.toLocaleString()
    if (col.property === 'balance') return (totalBalance >= 0 ? '+' : '') + totalBalance.toLocaleString()
    if (col.property === 'ratio') {
      const pct = totalAmount > 0 ? 100 : 0
      return pct.toFixed(1) + '%'
    }
    if (col.property === 'count') return totalCount.toString()
    if (!col.property && i === columns.length - 1) {
      const ir = totalAmount > 0 ? Math.round((totalIncome / totalAmount) * 100) : 0
      return ir + '%'
    }
    return ''
  })
}

const visualSummaryCards = computed(() => {
  const records = appStore.financeRecords
  const incomeByCategory: Record<string, number> = {}
  const expenseByCategory: Record<string, number> = {}
  records.forEach(r => {
    const cat = r.category || '未知'
    if (r.type === '收入') {
      incomeByCategory[cat] = (incomeByCategory[cat] || 0) + Number(r.amount)
    } else {
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + Number(r.amount)
    }
  })

  const colors = ['#67c23a', '#409eff', '#e6a23c', '#909399', '#f56c6c', '#8b5cf6', '#06b6d4', '#ec4899']
  const result: { label: string; value: number; color: string }[] = []
  let idx = 0

  Object.entries(incomeByCategory).sort((a, b) => b[1] - a[1]).forEach(([cat, val]) => {
    if (val > 0) {
      result.push({ label: `[收入] ${cat}`, value: val, color: colors[idx % colors.length] })
      idx++
    }
  })
  Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]).forEach(([cat, val]) => {
    if (val > 0) {
      result.push({ label: `[支出] ${cat}`, value: val, color: colors[idx % colors.length] })
      idx++
    }
  })
  return result
})

// ========== 图表 refs ==========
const pieChartRef = ref<HTMLElement>()
const barChartRef = ref<HTMLElement>()
const lineChartRef = ref<HTMLElement>()
const gaugeHealthRef = ref<HTMLElement>()
const gaugeBalanceRef = ref<HTMLElement>()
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

  const incomeVal = totalIncome.value
  const expenseVal = totalExpense.value
  const balanceVal = netBalance.value

  // ----- 仪表盘图：收支健康度 -----
  if (gaugeHealthRef.value) {
    const gaugeHealth = echarts.init(gaugeHealthRef.value)
    charts.push(gaugeHealth)
    // 健康度 = 收入/(收入+支出) * 100，结余为正则加分
    const totalFlow = incomeVal + expenseVal
    const healthScore = totalFlow > 0
      ? Math.min(100, Math.round((incomeVal / totalFlow) * 80 + (balanceVal > 0 ? 20 : 0)))
      : 50
    gaugeHealth.setOption({
      series: [{
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        center: ['50%', '55%'],
        radius: '90%',
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          show: true,
          lineStyle: {
            width: 18,
            color: [
              [0.3, '#f56c6c'],
              [0.7, '#e6a23c'],
              [1, '#67c23a'],
            ],
          },
        },
        pointer: { length: '60%', width: 6, itemStyle: { color: '#409eff' } },
        axisTick: { distance: -18, length: 8, lineStyle: { width: 1, color: '#999' } },
        splitLine: { distance: -22, length: 18, lineStyle: { width: 2, color: '#999' } },
        axisLabel: { distance: 30, color: '#999', fontSize: 10 },
        detail: {
          valueAnimation: true,
          fontSize: 24,
          fontWeight: 'bold',
          color: '#303133',
          offsetCenter: [0, '65%'],
          formatter: '{value}分',
        },
        title: { offsetCenter: [0, '90%'], fontSize: 13, color: '#606266' },
        data: [{ value: healthScore, name: '健康度评分' }],
      }],
    })
  }

  // ----- 仪表盘图：结余率 -----
  if (gaugeBalanceRef.value) {
    const gaugeBalance = echarts.init(gaugeBalanceRef.value)
    charts.push(gaugeBalance)
    // 结余率 = (收入-支出)/收入 * 100，范围 clamp 到 0~100
    const balanceRate = incomeVal > 0
      ? Math.min(100, Math.max(0, Math.round((balanceVal / incomeVal) * 100)))
      : 0
    gaugeBalance.setOption({
      series: [{
        type: 'gauge',
        startAngle: 210,
        endAngle: -30,
        center: ['50%', '55%'],
        radius: '90%',
        min: 0,
        max: 100,
        splitNumber: 10,
        axisLine: {
          show: true,
          lineStyle: {
            width: 18,
            color: [
              [0.2, '#f56c6c'],
              [0.5, '#e6a23c'],
              [0.8, '#67c23a'],
              [1, '#409eff'],
            ],
          },
        },
        pointer: { length: '60%', width: 6, itemStyle: { color: '#8b5cf6' } },
        axisTick: { distance: -18, length: 8, lineStyle: { width: 1, color: '#999' } },
        splitLine: { distance: -22, length: 18, lineStyle: { width: 2, color: '#999' } },
        axisLabel: { distance: 30, color: '#999', fontSize: 10 },
        detail: {
          valueAnimation: true,
          fontSize: 24,
          fontWeight: 'bold',
          color: '#303133',
          offsetCenter: [0, '65%'],
          formatter: '{value}%',
        },
        title: { offsetCenter: [0, '90%'], fontSize: 13, color: '#606266' },
        data: [{ value: balanceRate, name: '结余率' }],
      }],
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

/* 可视化表格 */
.ratio-bar-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: center;
}
.ratio-bar-bg {
  width: 60px;
  height: 8px;
  background: #ebeef5;
  border-radius: 4px;
  overflow: hidden;
}
.ratio-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}
.ratio-text {
  font-size: 12px;
  color: #606266;
  min-width: 36px;
  text-align: left;
}
.amount-income {
  color: #67c23a;
}
.amount-expense {
  color: #f56c6c;
}

/* 汇总卡片 */
.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  background: #fff;
  border: 1px solid #ebeef5;
}
.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
}
.stat-card-income {
  border-left: 4px solid #67c23a;
}
.stat-card-expense {
  border-left: 4px solid #f56c6c;
}
.stat-card-balance {
  border-left: 4px solid #409eff;
}
.stat-card-icon {
  font-size: 32px;
  flex-shrink: 0;
}
.stat-card-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stat-card-label {
  font-size: 13px;
  color: #909399;
}
.stat-card-value {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}
.stat-card-value.income {
  color: #67c23a;
}
.stat-card-value.expense {
  color: #f56c6c;
}
.stat-card-value.balance-positive {
  color: #409eff;
}
.stat-card-value.balance-negative {
  color: #f56c6c;
}

.chart-box {
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  border: 1px solid #ebeef5;
  margin-bottom: 16px;
}
.chart-box h3 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  text-align: center;
}
</style>

<style>
/* 全局样式：可视化表格行高亮（不能 scoped） */
.visual-row-profit {
  background-color: #f0f9eb !important;
}
.visual-row-loss {
  background-color: #fef0f0 !important;
}
</style>
