<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="sidebarCollapsed ? '64px' : '220px'" class="layout-aside">
      <div class="logo" @click="router.push('/dashboard')">
        <el-icon :size="28" color="#409eff"><Odometer /></el-icon>
        <span v-show="!sidebarCollapsed" class="logo-text">乡村治理系统</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="sidebarCollapsed"
        :router="true"
        background-color="#001529"
        text-color="#ffffffb3"
        active-text-color="#fff"
      >
        <template v-for="item in menuItems" :key="item.path">
          <!-- 无子菜单项 -->
          <el-menu-item v-if="!item.children && checkRole(item)" :index="item.path">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
          <!-- 有子菜单项 -->
          <el-sub-menu v-else-if="item.children && checkRole(item)" :index="item.path">
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.title }}</span>
            </template>
            <el-menu-item
              v-for="child in item.children"
              :key="child.path"
              :index="child.path"
            >
              {{ child.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <!-- 顶部栏 -->
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon :size="20" class="collapse-btn" @click="appStore.toggleSidebar()">
            <Fold v-if="!sidebarCollapsed" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="parentTitle">{{ parentTitle }}</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta.title">{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tooltip content="数据导入" placement="bottom">
            <el-button text circle @click="router.push('/data-import')" v-if="authStore.isAdmin">
              <el-icon :size="18"><Upload /></el-icon>
            </el-button>
          </el-tooltip>
          <el-dropdown trigger="click">
            <span class="user-info">
              <el-avatar :size="32" icon="UserFilled" />
              <span class="username">{{ authStore.currentUser?.realName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/system/settings')">
                  <el-icon><Setting /></el-icon>系统设置
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主内容 -->
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()

onMounted(() => {
  appStore.loadAllData()
})


const sidebarCollapsed = computed(() => appStore.sidebarCollapsed)

const parentTitle = computed(() => route.meta.parentTitle as string | undefined)

interface MenuItem {
  path: string
  title: string
  icon: string
  children?: { path: string; title: string }[]
  roles?: string[]
}

const menuItems = computed(() => {
  const items: MenuItem[] = [
  { path: '/dashboard', title: '首页驾驶舱', icon: 'Odometer' },
  { path: '/residents', title: '居民管理', icon: 'User' },
  {
    path: '/party', title: '党建工作', icon: 'Flag',
    children: [
      { path: '/party/overview', title: '党员概况' },
      { path: '/party/members', title: '党员管理' },
      { path: '/party/dues', title: '党费收缴' },
      { path: '/party/meetings', title: '会议记录' },
    ],
  },
  { path: '/village-affairs', title: '村务工作', icon: 'Document' },
  {
    path: '/civil-services', title: '民政服务', icon: 'HelpFilled',
    children: [
      { path: '/civil-services/overview', title: '服务总览' },
      { path: '/civil-services/dibao', title: '低保管理' },
      { path: '/civil-services/wubao', title: '五保管理' },
      { path: '/civil-services/disabled', title: '残疾人管理' },
      { path: '/civil-services/temp-relief', title: '临时救助' },
      { path: '/civil-services/funeral', title: '丧葬补贴' },
      { path: '/civil-services/veteran', title: '退役军人' },
      { path: '/civil-services/medical', title: '医保管理' },
      { path: '/civil-services/agriculture', title: '惠农计划' },
      { path: '/civil-services/education', title: '雨露计划' },
    ],
  },
  { path: '/construction', title: '城建与国土', icon: 'HomeFilled' },
  { path: '/security-comprehensive', title: '综治概况', icon: 'Shield' },
  { path: '/safety', title: '安全生产', icon: 'WarningFilled' },
  { path: '/appeals', title: '日常办公与诉求', icon: 'ChatDotSquare' },
  { path: '/finance', title: '财务管理', icon: 'Money', roles: ['admin'] },
  { path: '/system', title: '系统管理', icon: 'Setting', roles: ['admin'] },
  ]
  return items
})

function checkRole(item: any): boolean {
  if (!item.roles) return true
  return authStore.isAdmin
}

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.layout-aside {
  background-color: #001529;
  overflow-y: auto;
  overflow-x: hidden;
  transition: width 0.3s;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-text {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
}

.layout-header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  z-index: 10;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  cursor: pointer;
  color: #606266;
}

.collapse-btn:hover {
  color: #409eff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.2s;
}

.user-info:hover {
  background: #f5f7fa;
}

.username {
  font-size: 14px;
  color: #303133;
}

.layout-main {
  background: #f0f2f5;
  overflow-y: auto;
  padding: 0;
}

.el-menu {
  border-right: none;
}
</style>
