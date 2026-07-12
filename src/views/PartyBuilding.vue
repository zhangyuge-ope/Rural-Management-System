<template>
  <div class="page-container">
    <div class="page-header">
      <h2>党建工作</h2>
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

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" class="content-tabs">
      <el-tab-pane label="党员信息" name="members">
        <el-table :data="appStore.partyMembers" stripe border>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="naturalGroup" label="自然组" width="100" />
          <el-table-column prop="partyDuty" label="党内职务" width="120" />
          <el-table-column prop="partyAge" label="党龄" width="60" />
          <el-table-column prop="joinPartyDate" label="入党日期" width="120" />
          <el-table-column prop="phone" label="手机号" width="130" />
          <el-table-column label="三委成员" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.isCommitteeMember" type="success" size="small">{{ row.committeeRole }}</el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="三委成员" name="committee">
        <el-table :data="committeeMembers" stripe border>
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column prop="naturalGroup" label="自然组" width="100" />
          <el-table-column prop="committeeRole" label="三委职务" width="150" />
          <el-table-column prop="partyDuty" label="党内职务" width="120" />
          <el-table-column prop="phone" label="手机号" width="130" />
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="党费收缴" name="dues">
        <el-button type="primary" style="margin-bottom: 12px">新增收缴记录</el-button>
        <el-table :data="appStore.partyDues" stripe border>
          <el-table-column prop="memberName" label="党员姓名" width="100" />
          <el-table-column prop="amount" label="金额(元)" width="100" />
          <el-table-column prop="dueDate" label="收缴日期" width="120" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.status === '已缴' ? 'success' : 'danger'" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="年度会议" name="meetings">
        <el-button type="primary" style="margin-bottom: 12px">新增会议记录</el-button>
        <el-table :data="appStore.partyMeetings" stripe border>
          <el-table-column prop="title" label="会议主题" width="200" />
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="location" label="地点" width="120" />
          <el-table-column prop="participants" label="参会人数" width="80" />
          <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import * as echarts from 'echarts'

const route = useRoute()
const appStore = useAppStore()
const activeTab = ref((route.meta.tab as string) || 'members')
const partyAgeChartRef = ref<HTMLElement>()
const politicalChartRef = ref<HTMLElement>()
const charts: echarts.ECharts[] = []

const partyStats = computed(() => [
  { label: '党员总数', value: appStore.partyMembers.length, color: '#f56c6c' },
  { label: '三委成员', value: committeeMembers.value.length, color: '#409eff' },
  { label: '本年度党费已缴', value: appStore.partyDues.filter(d => d.status === '已缴').length, color: '#67c23a' },
  { label: '本年度会议', value: appStore.partyMeetings.length, color: '#e6a23c' },
])

const committeeMembers = computed(() =>
  appStore.partyMembers.filter(m => m.isCommitteeMember)
)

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
