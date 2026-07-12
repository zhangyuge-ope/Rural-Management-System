<template>
  <div class="page-container">
    <!-- 搜索栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="searchForm" size="default">
        <el-form-item label="快速搜索">
          <el-input
            v-model="searchForm.keyword"
            placeholder="姓名 / 身份证号 / 手机号 / 拼音首字母"
            clearable
            style="width: 360px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="searchForm.keyword = ''; searchResults = []">重置</el-button>
        </el-form-item>
      </el-form>
      <!-- 搜索结果 -->
      <div v-if="searchResults.length > 0" class="search-results">
        <el-table :data="searchResults" stripe size="small" @row-click="goToResident">
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="idCard" label="身份证号" width="180" />
          <el-table-column prop="phone" label="手机号" width="130" />
          <el-table-column prop="groupName" label="自然组" width="100" />
          <el-table-column prop="householdRelation" label="与户主关系" width="100" />
        </el-table>
      </div>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6" :md="4" v-for="stat in statCards" :key="stat.label">
        <div class="stat-card" :style="{ borderTop: `3px solid ${stat.color}` }">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16">
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>人口结构图</h3>
          <div ref="populationChartRef" style="height: 300px"></div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>党员年龄分布</h3>
          <div ref="partyAgeChartRef" style="height: 300px"></div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>自然组党员分布</h3>
          <div ref="partyGroupChartRef" style="height: 300px"></div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>月度人口变动趋势</h3>
          <div ref="trendChartRef" style="height: 300px"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import * as echarts from 'echarts'
import { getPinyinInitials } from '@/utils'

const router = useRouter()
const appStore = useAppStore()

const searchForm = ref({ keyword: '' })
const searchResults = ref<any[]>([])

const chartRefs = {
  populationChartRef: ref<HTMLElement>(),
  partyAgeChartRef: ref<HTMLElement>(),
  partyGroupChartRef: ref<HTMLElement>(),
  trendChartRef: ref<HTMLElement>(),
}

const { populationChartRef, partyAgeChartRef, partyGroupChartRef, trendChartRef } = chartRefs

const charts: echarts.ECharts[] = []

const statCards = computed(() => [
  { label: '总人口', value: appStore.systemOverview.totalPopulation, color: '#409eff' },
  { label: '总户数', value: appStore.systemOverview.totalHouseholds, color: '#67c23a' },
  { label: '男性', value: appStore.systemOverview.maleCount, color: '#409eff' },
  { label: '女性', value: appStore.systemOverview.femaleCount, color: '#e6a23c' },
  { label: '老年人', value: appStore.systemOverview.elderlyCount, color: '#f56c6c' },
  { label: '常住人口', value: appStore.systemOverview.permanentCount, color: '#67c23a' },
  { label: '外出务工', value: appStore.systemOverview.migrantWorkerCount, color: '#e6a23c' },
  { label: '在校学生', value: appStore.systemOverview.studentCount, color: '#409eff' },
  { label: '劳动年龄', value: appStore.systemOverview.workingAgeCount, color: '#909399' },
])

function handleSearch() {
  const keyword = searchForm.value.keyword.trim()
  if (!keyword) {
    searchResults.value = []
    return
  }
  const all = appStore.residents
  searchResults.value = all.filter(r => {
    const pinyin = getPinyinInitials(r.name).toLowerCase()
    return r.name.includes(keyword) ||
      r.idCard.includes(keyword) ||
      r.phone.includes(keyword) ||
      pinyin.includes(keyword.toLowerCase())
  })
}

function goToResident(row: any) {
  router.push({ path: '/residents', query: { id: row.id } })
}

function initCharts() {
  // 人口结构图 - 饼图
  if (populationChartRef.value) {
    const chart = echarts.init(populationChartRef.value)
    charts.push(chart)
    chart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: '0%' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
        data: [
          { value: appStore.systemOverview.maleCount, name: '男性', itemStyle: { color: '#409eff' } },
          { value: appStore.systemOverview.femaleCount, name: '女性', itemStyle: { color: '#e6a23c' } },
          { value: appStore.systemOverview.elderlyCount, name: '老年人', itemStyle: { color: '#f56c6c' } },
          { value: appStore.systemOverview.workingAgeCount, name: '劳动年龄', itemStyle: { color: '#67c23a' } },
        ],
      }],
    })
  }

  // 党员年龄分布 - 柱状图
  if (partyAgeChartRef.value) {
    const chart = echarts.init(partyAgeChartRef.value)
    charts.push(chart)
    const ageGroups = ['30岁以下', '31-40岁', '41-50岁', '51-60岁', '60岁以上']
    const members = appStore.partyMembers
    const ageData = ageGroups.map(g => {
      if (g === '30岁以下') return members.filter(m => m.partyAge < 30).length
      if (g === '31-40岁') return members.filter(m => m.partyAge >= 30 && m.partyAge < 40).length
      if (g === '41-50岁') return members.filter(m => m.partyAge >= 40 && m.partyAge < 50).length
      if (g === '51-60岁') return members.filter(m => m.partyAge >= 50 && m.partyAge < 60).length
      return members.filter(m => m.partyAge >= 60).length
    })
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ageGroups },
      yAxis: { type: 'value' },
      series: [{
        type: 'bar',
        data: ageData,
        itemStyle: { color: '#409eff', borderRadius: [4, 4, 0, 0] },
        barWidth: '40%',
      }],
    })
  }

  // 自然组党员分布 - 饼图
  if (partyGroupChartRef.value) {
    const chart = echarts.init(partyGroupChartRef.value)
    charts.push(chart)
    const groupMap = new Map<string, number>()
    appStore.partyMembers.forEach(m => {
      groupMap.set(m.naturalGroup, (groupMap.get(m.naturalGroup) || 0) + 1)
    })
    const data = Array.from(groupMap.entries()).map(([name, value]) => ({ name, value }))
    chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
      legend: { bottom: '0%', type: 'scroll' },
      series: [{
        type: 'pie',
        radius: '60%',
        center: ['50%', '45%'],
        data,
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      }],
    })
  }

  // 月度人口变动趋势 - 折线图
  if (trendChartRef.value) {
    const chart = echarts.init(trendChartRef.value)
    charts.push(chart)
    const months = appStore.populationTrends.map(t => t.month)
    const births = appStore.populationTrends.map(t => t.births)
    const deaths = appStore.populationTrends.map(t => t.deaths)
    const movesIn = appStore.populationTrends.map(t => t.moveIn)
    const movesOut = appStore.populationTrends.map(t => t.moveOut)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { bottom: '0%', data: ['出生', '死亡', '迁入', '迁出'] },
      xAxis: { type: 'category', data: months, axisLabel: { rotate: 45 } },
      yAxis: { type: 'value' },
      series: [
        { name: '出生', type: 'line', data: births, smooth: true, lineStyle: { color: '#67c23a' }, itemStyle: { color: '#67c23a' } },
        { name: '死亡', type: 'line', data: deaths, smooth: true, lineStyle: { color: '#f56c6c' }, itemStyle: { color: '#f56c6c' } },
        { name: '迁入', type: 'line', data: movesIn, smooth: true, lineStyle: { color: '#409eff' }, itemStyle: { color: '#409eff' } },
        { name: '迁出', type: 'line', data: movesOut, smooth: true, lineStyle: { color: '#e6a23c' }, itemStyle: { color: '#e6a23c' } },
      ],
    })
  }
}

function handleResize() {
  charts.forEach(c => c.resize())
}

onMounted(() => {
  nextTick(initCharts)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  charts.forEach(c => c.dispose())
})
</script>

<style scoped>
.search-card {
  margin-bottom: 16px;
}

.search-results {
  margin-top: 8px;
}

.stat-row {
  margin-bottom: 16px;
}

.stat-row .el-col {
  margin-bottom: 12px;
}
</style>
