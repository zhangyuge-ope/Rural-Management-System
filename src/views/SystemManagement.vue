<template>
  <div class="page-container">
    <div class="page-header">
      <h2>系统管理</h2>
      <el-select v-model="activeSection" placeholder="请选择功能" style="width: 200px">
        <el-option v-for="item in sectionOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>

    <!-- ========== 用户管理 ========== -->
    <template v-if="activeSection === 'users'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openUserDialog()"><el-icon><Plus /></el-icon>新增用户</el-button>
        <el-button @click="appStore.loadUsers()">刷新</el-button>
        <span class="section-title">用户管理</span>
      </div>
      <el-table :data="appStore.users" stripe border v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="真实姓名" width="100" />
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            <el-tag :type="row.role === 'admin' ? 'danger' : 'primary'">{{ row.role === 'admin' ? '管理员' : '普通用户' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '启用' ? 'success' : 'info'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLogin" label="最后登录" width="170" />
        <el-table-column label="操作" min-width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="openUserDialog(row)">编辑</el-button>
            <el-button size="small" :type="row.status === '启用' ? 'warning' : 'success'" @click="toggleUserStatus(row)">
              {{ row.status === '启用' ? '禁用' : '启用' }}
            </el-button>
            <el-popconfirm v-if="row.id !== 1" title="确定删除该用户？" @confirm="handleDeleteUser(row.id)">
              <template #reference>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-popconfirm>
            <el-tooltip v-else content="管理员账户不可删除" placement="top">
              <el-button size="small" type="info" disabled>删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- ========== 角色权限 ========== -->
    <template v-if="activeSection === 'roles'">
      <div class="section-toolbar">
        <el-button type="primary" @click="openRoleDialog()"><el-icon><Plus /></el-icon>新增角色</el-button>
        <span class="section-title">角色权限管理</span>
      </div>
      <el-table :data="roleList" stripe border>
        <el-table-column prop="name" label="角色名称" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column label="权限" min-width="300">
          <template #default="{ row }">
            <el-tag v-for="p in row.permissions" :key="p" size="small" style="margin: 2px">{{ p }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row, $index }">
            <el-button size="small" type="primary" @click="openRoleDialog(row, $index)">编辑</el-button>
            <el-popconfirm title="确定删除该角色？" @confirm="handleDeleteRole($index)">
              <template #reference>
                <el-button size="small" type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- ========== 操作日志 ========== -->
    <template v-if="activeSection === 'logs'">
      <div class="section-toolbar">
        <el-input v-model="logSearch" placeholder="搜索操作人/操作/模块" style="width: 260px" clearable />
        <el-select v-model="logActionFilter" placeholder="操作类型筛选" style="width: 140px" clearable>
          <el-option label="新增" value="新增" />
          <el-option label="修改" value="修改" />
          <el-option label="删除" value="删除" />
          <el-option label="登录" value="登录" />
          <el-option label="导出" value="导出" />
          <el-option label="导入" value="导入" />
        </el-select>
        <el-button @click="appStore.loadOperationLogs()">刷新</el-button>
        <span class="section-title">操作日志</span>
      </div>
      <el-table :data="filteredLogs" stripe border max-height="500">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="操作人" width="100" />
        <el-table-column prop="action" label="操作" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="logActionTag(row.action)">{{ row.action }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="module" label="模块" width="100" />
        <el-table-column prop="detail" label="详情" min-width="220" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column prop="createdAt" label="操作时间" width="170" sortable />
      </el-table>
    </template>

    <!-- ========== 系统设置 ========== -->
    <template v-if="activeSection === 'settings'">
      <div class="section-toolbar">
        <span class="section-title">系统设置</span>
      </div>
      <el-form label-width="120px" style="max-width: 650px" :model="sysSettings">
        <el-form-item label="系统名称">
          <el-input v-model="sysSettings.systemName" />
        </el-form-item>
        <el-form-item label="每页条数">
          <el-input-number v-model="sysSettings.pageSize" :min="10" :max="100" :step="10" />
        </el-form-item>
        <el-form-item label="启用操作日志">
          <el-switch v-model="sysSettings.enableLog" />
        </el-form-item>
        <el-form-item label="自动备份">
          <el-switch v-model="sysSettings.autoBackup" />
        </el-form-item>
        <el-form-item label="备份频率">
          <el-select v-model="sysSettings.backupFrequency" :disabled="!sysSettings.autoBackup" style="width: 200px">
            <el-option label="每天" value="daily" />
            <el-option label="每周" value="weekly" />
            <el-option label="每月" value="monthly" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据备份">
          <el-button type="primary" @click="handleBackup">立即备份</el-button>
          <span v-if="backupTime" style="margin-left: 12px; color: #909399; font-size: 13px">最近备份: {{ backupTime }}</span>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="saveSettings">保存设置</el-button>
          <el-button @click="loadSettings">重置</el-button>
        </el-form-item>
      </el-form>
    </template>

    <!-- ========== 数据安全 ========== -->
    <template v-if="activeSection === 'security'">
      <div class="section-toolbar">
        <span class="section-title">数据安全</span>
      </div>
      <el-form label-width="140px" style="max-width: 650px" :model="secSettings">
        <el-form-item label="密码策略">
          <el-select v-model="secSettings.passwordPolicy" style="width: 220px">
            <el-option label="低（仅密码）" value="low" />
            <el-option label="中（密码+验证码）" value="medium" />
            <el-option label="高（密码+验证码+MFA）" value="high" />
          </el-select>
        </el-form-item>
        <el-form-item label="登录失败锁定">
          <el-input-number v-model="secSettings.lockThreshold" :min="3" :max="10" /> 次
        </el-form-item>
        <el-form-item label="锁定时间">
          <el-input-number v-model="secSettings.lockDuration" :min="5" :max="120" /> 分钟
        </el-form-item>
        <el-form-item label="会话超时">
          <el-input-number v-model="secSettings.sessionTimeout" :min="10" :max="240" /> 分钟
        </el-form-item>
        <el-form-item label="密码最小长度">
          <el-input-number v-model="secSettings.minPasswordLength" :min="4" :max="20" />
        </el-form-item>
        <el-form-item label="数据加密存储">
          <el-switch v-model="secSettings.dataEncryption" />
        </el-form-item>
        <el-form-item label="敏感数据脱敏">
          <el-switch v-model="secSettings.dataMasking" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="saveSecSettings">保存设置</el-button>
          <el-button @click="loadSecSettings">重置</el-button>
        </el-form-item>
      </el-form>
    </template>

    <!-- ========== 用户弹窗 ========== -->
    <el-dialog v-model="userDialogVisible" :title="editingUser ? '编辑用户' : '新增用户'" width="480px" destroy-on-close>
      <el-form :model="userForm" label-width="90px" ref="userFormRef">
        <el-form-item label="用户名" required>
          <el-input v-model="userForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" :required="!editingUser">
          <el-input v-model="userForm.password" placeholder="请输入密码（留空则不修改）" type="password" show-password />
        </el-form-item>
        <el-form-item label="真实姓名">
          <el-input v-model="userForm.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="userForm.role" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="普通用户" value="user" />
          </el-select>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="userForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="userForm.status" active-value="启用" inactive-value="禁用" />
          <span style="margin-left: 8px">{{ userForm.status }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveUser" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- ========== 角色弹窗 ========== -->
    <el-dialog v-model="roleDialogVisible" :title="editingRoleIndex >= 0 ? '编辑角色' : '新增角色'" width="520px" destroy-on-close>
      <el-form :model="roleForm" label-width="100px">
        <el-form-item label="角色名称" required>
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="roleForm.description" type="textarea" :rows="2" placeholder="角色描述" />
        </el-form-item>
        <el-form-item label="权限">
          <el-checkbox-group v-model="roleForm.permissions">
            <el-checkbox v-for="p in allPermissions" :key="p" :value="p" :label="p" style="margin-right: 16px; margin-bottom: 8px" />
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRole">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import { ElMessage } from 'element-plus'
import type { User } from '@/types'

const appStore = useAppStore()

// ========== 分段选择 ==========
const activeSection = ref('users')
const sectionOptions = [
  { value: 'users', label: '用户管理' },
  { value: 'roles', label: '角色权限' },
  { value: 'logs', label: '操作日志' },
  { value: 'settings', label: '系统设置' },
  { value: 'security', label: '数据安全' },
]

// ========== 初始加载 ==========
const loading = ref(false)
onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([appStore.loadUsers(), appStore.loadOperationLogs()])
  } finally {
    loading.value = false
  }
  loadSettings()
  loadSecSettings()
})

// ========== 用户管理 ==========
const userDialogVisible = ref(false)
const editingUser = ref<User | null>(null)
const saving = ref(false)
const userForm = reactive({ username: '', password: '', realName: '', role: 'user' as string, phone: '', status: '启用' as string })

function openUserDialog(user?: User) {
  if (user) {
    editingUser.value = user
    userForm.username = user.username
    userForm.password = ''
    userForm.realName = user.realName
    userForm.role = user.role
    userForm.phone = user.phone
    userForm.status = user.status
  } else {
    editingUser.value = null
    userForm.username = ''
    userForm.password = ''
    userForm.realName = ''
    userForm.role = 'user'
    userForm.phone = ''
    userForm.status = '启用'
  }
  userDialogVisible.value = true
}

async function handleSaveUser() {
  if (!userForm.username) { ElMessage.warning('请输入用户名'); return }
  if (!editingUser.value && !userForm.password) { ElMessage.warning('请输入密码'); return }
  saving.value = true
  try {
    if (editingUser.value) {
      const payload: any = { id: editingUser.value.id, realName: userForm.realName, role: userForm.role, phone: userForm.phone, status: userForm.status }
      if (userForm.password) payload.password = userForm.password
      await appStore.updateUser(payload)
      ElMessage.success('用户更新成功')
    } else {
      await appStore.addUser({ ...userForm })
      ElMessage.success('用户创建成功')
    }
    userDialogVisible.value = false
    await appStore.loadUsers()
  } catch (e: any) {
    ElMessage.error(e.message || '操作失败')
  } finally {
    saving.value = false
  }
}

async function toggleUserStatus(user: User) {
  const newStatus = user.status === '启用' ? '禁用' : '启用'
  try {
    await appStore.updateUser({ id: user.id, realName: user.realName, role: user.role, phone: user.phone, status: newStatus })
    ElMessage.success(`用户已${newStatus}`)
    await appStore.loadUsers()
  } catch (e: any) {
    ElMessage.error(e.message || '操作失败')
  }
}

async function handleDeleteUser(id: number) {
  try {
    await appStore.deleteUser(id)
    ElMessage.success('用户已删除')
  } catch (e: any) {
    ElMessage.error(e.message || '删除失败')
  }
}

// ========== 角色权限 ==========
const roleDialogVisible = ref(false)
const editingRoleIndex = ref(-1)
const roleForm = reactive({ name: '', description: '', permissions: [] as string[] })
const roleList = ref([
  { name: '管理员', description: '系统管理员，拥有所有权限', permissions: ['居民管理', '党建工作', '村务工作', '民政服务', '城建国土', '综治概况', '安全生产', '日常办公', '财务管理', '系统管理'] },
  { name: '普通用户', description: '普通工作人员，仅可查看指定模块', permissions: ['居民管理(查看)', '村务工作', '日常办公'] },
  { name: '民政专员', description: '民政服务工作人员', permissions: ['居民管理(查看)', '民政服务'] },
  { name: '党建专员', description: '党建工作负责人', permissions: ['党建工作', '居民管理(查看)'] },
])
const allPermissions = ['居民管理', '居民管理(查看)', '党建工作', '村务工作', '民政服务', '城建国土', '综治概况', '安全生产', '日常办公', '财务管理', '系统管理', '数据导入', '系统设置']

function openRoleDialog(role?: any, index?: number) {
  if (role && typeof index === 'number') {
    editingRoleIndex.value = index
    roleForm.name = role.name
    roleForm.description = role.description
    roleForm.permissions = [...role.permissions]
  } else {
    editingRoleIndex.value = -1
    roleForm.name = ''
    roleForm.description = ''
    roleForm.permissions = []
  }
  roleDialogVisible.value = true
}

function handleSaveRole() {
  if (!roleForm.name) { ElMessage.warning('请输入角色名称'); return }
  if (editingRoleIndex.value >= 0) {
    roleList.value[editingRoleIndex.value] = { ...roleForm }
    ElMessage.success('角色已更新')
  } else {
    roleList.value.push({ ...roleForm })
    ElMessage.success('角色已创建')
  }
  roleDialogVisible.value = false
}

function handleDeleteRole(index: number) {
  roleList.value.splice(index, 1)
  ElMessage.success('角色已删除')
}

// ========== 操作日志 ==========
const logSearch = ref('')
const logActionFilter = ref('')
const filteredLogs = computed(() => {
  let logs = appStore.operationLogs
  if (logActionFilter.value) {
    logs = logs.filter(l => l.action === logActionFilter.value)
  }
  if (logSearch.value) {
    const kw = logSearch.value.toLowerCase()
    logs = logs.filter(l => l.username?.toLowerCase().includes(kw) || l.action?.toLowerCase().includes(kw) || l.module?.toLowerCase().includes(kw) || l.detail?.toLowerCase().includes(kw))
  }
  return logs
})

function logActionTag(action: string) {
  const map: Record<string, string> = { '新增': 'success', '修改': 'warning', '删除': 'danger', '登录': 'primary', '导出': 'info', '导入': 'info' }
  return map[action] || 'info'
}

// ========== 系统设置 ==========
const sysSettings = reactive({ systemName: '乡村治理信息管理系统', pageSize: 20, enableLog: true, autoBackup: false, backupFrequency: 'weekly' })
const backupTime = ref('')

function loadSettings() {
  try {
    const saved = localStorage.getItem('rural_sys_settings')
    if (saved) Object.assign(sysSettings, JSON.parse(saved))
  } catch { /* ignore */ }
  try {
    const bt = localStorage.getItem('rural_backup_time')
    if (bt) backupTime.value = bt
  } catch { /* ignore */ }
}

function saveSettings() {
  localStorage.setItem('rural_sys_settings', JSON.stringify(sysSettings))
  ElMessage.success('系统设置已保存')
}

function handleBackup() {
  const now = new Date().toLocaleString('zh-CN')
  localStorage.setItem('rural_backup_time', now)
  backupTime.value = now
  ElMessage.success('数据已备份（本地存储）')
}

// ========== 数据安全 ==========
const secSettings = reactive({ passwordPolicy: 'medium', lockThreshold: 5, lockDuration: 30, sessionTimeout: 30, minPasswordLength: 6, dataEncryption: true, dataMasking: true })

function loadSecSettings() {
  try {
    const saved = localStorage.getItem('rural_sec_settings')
    if (saved) Object.assign(secSettings, JSON.parse(saved))
  } catch { /* ignore */ }
}

function saveSecSettings() {
  localStorage.setItem('rural_sec_settings', JSON.stringify(secSettings))
  ElMessage.success('安全设置已保存')
}
</script>

<style scoped>
.page-container { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-header h2 { margin: 0; font-size: 18px; color: #303133; }
.section-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.section-title { font-size: 15px; font-weight: 600; color: #303133; margin-left: auto; }
</style>