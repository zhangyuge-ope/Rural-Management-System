<template>
  <div class="page-container">
    <div class="page-header"><h2>村务工作</h2></div>

    <!-- 本周提醒 -->
    <el-card shadow="never" class="section-card">
    <template #header>
        <span><el-icon><Bell /></el-icon> 本周提醒</span>
        <el-button type="primary" size="small" style="float: right" @click="showTodoDialog = true">新增提醒</el-button>
      </template>
      <div class="todo-filter-bar">
        <el-button
          :type="todoFilter === 'all' ? 'primary' : 'default'"
          size="small"
          @click="todoFilter = 'all'"
        >
          全部 ({{ appStore.todos.length }})
        </el-button>
        <el-button
          :type="todoFilter === '待处理' ? 'danger' : 'default'"
          size="small"
          @click="todoFilter = '待处理'"
        >
          <el-icon><WarningFilled /></el-icon> 未办理 ({{ pendingCount }})
        </el-button>
        <el-button
          :type="todoFilter === '处理中' ? 'warning' : 'default'"
          size="small"
          @click="todoFilter = '处理中'"
        >
          <el-icon><Loading /></el-icon> 办理中 ({{ processingCount }})
        </el-button>
        <el-button
          :type="todoFilter === '已完成' ? 'success' : 'default'"
          size="small"
          @click="todoFilter = '已完成'"
        >
          <el-icon><CircleCheckFilled /></el-icon> 已办理 ({{ completedCount }})
        </el-button>
      </div>
      <div class="todo-scroll-area">
        <el-timeline>
          <el-timeline-item
            v-for="todo in filteredTodos"
            :key="todo.id"
            :timestamp="todo.deadline"
            :type="todo.status === '已完成' ? 'success' : todo.status === '处理中' ? 'warning' : 'danger'"
          >
            <div class="todo-item-content">
              <div class="todo-item-header">
                <span :class="{ 'priority-high': todo.priority === '高' }">{{ todo.title }}</span>
                <span class="todo-assignee">- {{ todo.assignee }}</span>
              </div>
              <div class="todo-item-actions">
                <el-tag
                  :type="todo.status === '已完成' ? 'success' : todo.status === '处理中' ? 'warning' : 'info'"
                  effect="dark"
                  size="small"
                  class="todo-status-tag"
                  :class="{
                    'status-completed': todo.status === '已完成',
                    'status-processing': todo.status === '处理中',
                    'status-pending': todo.status === '待处理'
                  }"
                  @click="cycleTodoStatus(todo.id, todo.status)"
                  style="cursor: pointer"
                >
                  <el-icon style="margin-right: 3px; vertical-align: middle;">
                    <component :is="todo.status === '已完成' ? 'CircleCheckFilled' : todo.status === '处理中' ? 'Loading' : 'WarningFilled'" />
                  </el-icon>
                  {{ todo.status }}
                </el-tag>
                <el-button type="danger" size="small" link @click="deleteTodoItem(todo.id)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-card>

    <!-- 矛盾纠纷排查 -->
    <el-card shadow="never" class="section-card">
      <template #header>
        <span><el-icon><WarningFilled /></el-icon> 矛盾纠纷排查</span>
        <el-button type="primary" size="small" style="float: right" @click="showDisputeDialog = true">新增记录</el-button>
      </template>
      <el-table :data="appStore.disputes" stripe border>
        <el-table-column prop="title" label="标题" min-width="150" />
        <el-table-column prop="parties" label="当事人" width="150" />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              active-value="已完成"
              inactive-value="待处理"
              active-text="已完成"
              inactive-text="待处理"
              @change="() => {}"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="120" />
      </el-table>
    </el-card>

    <!-- 分类统计 -->
    <el-row :gutter="16">
      <el-col :span="6" v-for="item in disputeStats" :key="item.label">
        <div class="stat-card" :style="{ borderTop: `3px solid ${item.color}` }">
          <div class="stat-label">{{ item.label }}</div>
          <div class="stat-value" :style="{ color: item.color }">{{ item.value }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 新增提醒对话框 -->
    <el-dialog v-model="showTodoDialog" title="新增提醒" width="500px">
      <el-form :model="todoForm" label-width="80px">
        <el-form-item label="标题" required><el-input v-model="todoForm.title" /></el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="todoForm.priority">
            <el-option label="高" value="高" />
            <el-option label="中" value="中" />
            <el-option label="低" value="低" />
          </el-select>
        </el-form-item>
        <el-form-item label="截止日期"><el-input v-model="todoForm.deadline" placeholder="如: 2026-07-15" /></el-form-item>
        <el-form-item label="负责人"><el-input v-model="todoForm.assignee" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showTodoDialog = false">取消</el-button>
        <el-button type="primary" @click="addTodoItem">确定</el-button>
      </template>
    </el-dialog>

    <!-- 新增矛盾纠纷对话框 -->
    <el-dialog v-model="showDisputeDialog" title="新增矛盾纠纷" width="500px">
      <el-form :model="disputeForm" label-width="80px">
        <el-form-item label="标题" required><el-input v-model="disputeForm.title" /></el-form-item>
        <el-form-item label="当事人" required><el-input v-model="disputeForm.parties" /></el-form-item>
        <el-form-item label="类型"><el-input v-model="disputeForm.type" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="disputeForm.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDisputeDialog = false">取消</el-button>
        <el-button type="primary" @click="addDispute">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Bell, WarningFilled, Delete, CircleCheckFilled, Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const showTodoDialog = ref(false)
const showDisputeDialog = ref(false)
const todoForm = ref({ title: '', priority: '中', deadline: '', assignee: '' })
const disputeForm = ref({ title: '', parties: '', type: '', description: '' })

// 本周提醒筛选
const todoFilter = ref('all')

const pendingCount = computed(() => appStore.todos.filter(t => t.status === '待处理').length)
const processingCount = computed(() => appStore.todos.filter(t => t.status === '处理中').length)
const completedCount = computed(() => appStore.todos.filter(t => t.status === '已完成').length)

const filteredTodos = computed(() => {
  if (todoFilter.value === 'all') return appStore.todos
  return appStore.todos.filter(t => t.status === todoFilter.value)
})

const disputeStats = computed(() => [
  { label: '待处理', value: appStore.disputes.filter(d => d.status === '待处理').length, color: '#f56c6c' },
  { label: '处理中', value: appStore.disputes.filter(d => d.status === '处理中').length, color: '#e6a23c' },
  { label: '本月已办', value: appStore.disputes.filter(d => d.status === '已完成').length, color: '#67c23a' },
  { label: '本季度已办', value: appStore.disputes.filter(d => d.status === '已完成').length, color: '#409eff' },
])

async function addTodoItem() {
  if (!todoForm.value.title) {
    ElMessage.warning('请填写提醒标题')
    return
  }
  await appStore.addTodo({
    ...todoForm.value,
    status: '待处理',
  })
  showTodoDialog.value = false
  todoForm.value = { title: '', priority: '中', deadline: '', assignee: '' }
  ElMessage.success('新增成功')
}

async function cycleTodoStatus(id: number, currentStatus: string) {
  const nextStatus = currentStatus === '待处理' ? '处理中' : currentStatus === '处理中' ? '已完成' : '待处理'
  await appStore.updateTodo(id, { status: nextStatus })
  ElMessage.success(`状态已切换为: ${nextStatus}`)
}

async function deleteTodoItem(id: number) {
  await appStore.deleteTodo(id)
  ElMessage.success('已删除')
}

function addDispute() {
  if (!disputeForm.value.title || !disputeForm.value.parties) {
    ElMessage.warning('请填写必要信息')
    return
  }
  appStore.disputes.push({
    id: Date.now(),
    ...disputeForm.value,
    status: '待处理',
    createdAt: new Date().toISOString().slice(0, 10),
  })
  showDisputeDialog.value = false
  disputeForm.value = { title: '', parties: '', type: '', description: '' }
  ElMessage.success('新增成功')
}
</script>

<style scoped>
/* 筛选按钮栏 */
.todo-filter-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.todo-filter-bar .el-button {
  font-weight: 600;
}

/* 本周提醒滚动区域 - 使用界面原生滚动条 */
.todo-scroll-area {
  max-height: 400px;
  overflow-y: auto;
  padding-right: 4px;
  scrollbar-width: thin;
  scrollbar-color: #c0c4cc transparent;
}

/* 提醒项布局 */
.todo-item-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.todo-item-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  color: #000;
}

.todo-item-header .priority-high {
  color: #f56c6c;
  font-weight: 600;
}

.todo-assignee {
  color: #000;
  font-size: 13px;
  opacity: 0.65;
}

.todo-item-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ===== 状态标签醒目样式 ===== */
.todo-status-tag {
  font-size: 13px;
  font-weight: 700;
  padding: 5px 14px;
  letter-spacing: 0.8px;
  border-radius: 6px;
  transition: all 0.3s ease;
  border: none !important;
}

/* 已完成 - 绿色醒目 */
.todo-status-tag.status-completed {
  background: linear-gradient(135deg, #67c23a, #85ce61) !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.4);
}

/* 处理中 - 橙色醒目 + 呼吸动画 */
.todo-status-tag.status-processing {
  background: linear-gradient(135deg, #e6a23c, #f0c78a) !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(230, 162, 60, 0.4);
  animation: pulse-processing 1.5s ease-in-out infinite;
}

/* 待处理 - 红色醒目 + 闪烁动画 */
.todo-status-tag.status-pending {
  background: linear-gradient(135deg, #f56c6c, #f89898) !important;
  color: #fff !important;
  box-shadow: 0 2px 8px rgba(245, 108, 108, 0.4);
  animation: pulse-pending 1.2s ease-in-out infinite;
}

@keyframes pulse-processing {
  0%, 100% {
    box-shadow: 0 2px 8px rgba(230, 162, 60, 0.4);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 4px 16px rgba(230, 162, 60, 0.7);
    transform: scale(1.03);
  }
}

@keyframes pulse-pending {
  0%, 100% {
    box-shadow: 0 2px 8px rgba(245, 108, 108, 0.4);
    opacity: 1;
  }
  50% {
    box-shadow: 0 4px 16px rgba(245, 108, 108, 0.7);
    opacity: 0.85;
  }
}

.todo-status-tag:hover {
  transform: scale(1.08);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

/* 优先级高亮 */
.priority-high {
  color: #f56c6c;
  font-weight: 600;
}

/* 卡片间距 */
.section-card {
  margin-bottom: 20px;
}
</style>
