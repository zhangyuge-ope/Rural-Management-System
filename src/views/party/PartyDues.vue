<template>
  <div class="page-container">
    <div class="page-header">
      <h2>党费收缴记录</h2>
    </div>
    <el-table :data="appStore.partyDues" stripe border>
      <el-table-column prop="memberName" label="党员姓名" width="120" />
      <el-table-column prop="amount" label="金额(元)" width="100" />
      <el-table-column prop="dueDate" label="缴费截止日" width="120" />
      <el-table-column prop="paidDate" label="缴费日期" width="120" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === '已缴' ? 'success' : 'danger'">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'
const appStore = useAppStore()
</script>
