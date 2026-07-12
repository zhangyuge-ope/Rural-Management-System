<template>
  <div class="page-container">
    <div class="page-header">
      <h2>年度会议记录</h2>
    </div>
    <el-table :data="appStore.partyMeetings" stripe border>
      <el-table-column prop="title" label="会议主题" width="200" />
      <el-table-column prop="date" label="日期" width="120" />
      <el-table-column prop="location" label="地点" width="150" />
      <el-table-column prop="participants" label="参会人数" width="100" />
      <el-table-column prop="content" label="会议内容" min-width="300" show-overflow-tooltip />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'
const appStore = useAppStore()
</script>
