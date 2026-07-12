<template>
  <div class="page-container">
    <div class="page-header">
      <h2>党员概况</h2>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="12" :sm="6" v-for="stat in partyStats" :key="stat.label">
        <div class="stat-card" :style="{ borderTop: `3px solid ${stat.color}` }">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表 -->
    <el-row :gutter="16">
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>党龄分布</h3>
          <div ref="partyAgeChartRef" style="height: 280px"></div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>政治面貌分布</h3>
          <div ref="politicalChartRef" style="height: 280px"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>自然组党员分布</h3>
          <div ref="groupChartRef" style="height: 280px"></div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="chart-container">
          <h3>年龄分布</h3>
          <div ref="ageChartRef" style="height: 280px"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useAppStore } from '@/stores/app'
import * as echarts from 'echarts'

const appStore = useAppStore()
const partyAgeChartRef = ref<HTMLElement>()
const politicalChartRef = ref<HTMLElement>()
const groupChartRef = ref<HTMLElement>()
const ageChartRef = ref<HTMLElement>()
const charts: echarts.ECharts[] = []

const partyStats = computed(() => [
  { label: '党员总数', value: appStore.partyMembers.length, color: '#f56c6c' },
  { label: '三委成员', value: appStore.partyMembers.filter(m => m.isCommitteeMember).length, color: '#409eff' },
  { label: '本年度党费已缴', value: appStore.partyDues.filter(d => d.status === '已缴').length, color: '#67c23a' },
  { label: '本年度会议', value: appStore.partyMeetings.length, color: '#e6a23c' },
])

function initCharts() {
  // 党龄分布
  if (partyAgeChartRef.value) {
    const chart = echarts.init(partyAgeChartRef.value)
    charts.push(chart)
    const ranges = ['5年以下', '5-10年', '10-20年', '20-30年', '30年以上']
    const data = ranges.map(r => {
      if (r === '5年以下') return appStore.partyMembers.filter(m => m.partyAge < 5).length
      if (r === '5-10年') return appStore.partyMembers.filter(m => m.partyAge >= 5 && m.partyAge < 10).length
      if (r === '10-20年') return appStore.partyMembers.filter(m => m.partyAge >= 10 && m.partyAge < 20).length
      if (r === '20-30年') return appStore.partyMembers.filter(m => m.partyAge >= 20 && m.partyAge < 30).length
      return appStore.partyMembers.filter(m => m.partyAge >= 30).length
    })
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ranges },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data, itemStyle: { color: '#f56c6c', borderRadius: [4, 4, 0, 0] }, barWidth: '40%' }],
    })
  }

  // 政治面貌分布
  if (politicalChartRef.value) {
    const chart = echarts.init(politicalChartRef.value)
    charts.push(chart)
    const politicalMap = new Map<string, number>()
    appStore.residents.forEach(r => {
      politicalMap.set(r.politicalStatus, (politicalMap.get(r.politicalStatus) || 0) + 1)
    })
    const data = Array.from(politicalMap.entries()).map(([name, value]) => ({ name, value }))
    chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
      legend: { bottom: '0%' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        data,
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      }],
    })
  }

  // 自然组党员分布
  if (groupChartRef.value) {
    const chart = echarts.init(groupChartRef.value)
    charts.push(chart)
    const groupMap = new Map<string, number>()
    appStore.partyMembers.forEach(m => {
      groupMap.set(m.naturalGroup, (groupMap.get(m.naturalGroup) || 0) + 1)
    })
    const data = Array.from(groupMap.entries()).map(([name, value]) => ({ name, value }))
    chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
      legend: { bottom: '0%' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data,
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      }],
    })
  }

  // 年龄分布
  if (ageChartRef.value) {
    const chart = echarts.init(ageChartRef.value)
    charts.push(chart)
    const ranges = ['30岁以下', '30-40岁', '40-50岁', '50-60岁', '60岁以上']
    const data = ranges.map(r => {
      if (r === '30岁以下') return appStore.partyMembers.filter(m => m.age < 30).length
      if (r === '30-40岁') return appStore.partyMembers.filter(m => m.age >= 30 && m.age < 40).length
      if (r === '40-50岁') return appStore.partyMembers.filter(m => m.age >= 40 && m.age < 50).length
      if (r === '50-60岁') return appStore.partyMembers.filter(m => m.age >= 50 && m.age < 60).length
      return appStore.partyMembers.filter(m => m.age >= 60).length
    })
    chart.setOption({
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: ranges },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data, itemStyle: { color: '#409eff', borderRadius: [4, 4, 0, 0] }, barWidth: '40%' }],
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
