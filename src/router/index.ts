import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页驾驶舱', icon: 'Odometer' },
      },
      {
        path: 'residents',
        name: 'Residents',
        component: () => import('@/views/Residents.vue'),
        meta: { title: '居民管理', icon: 'User' },
      },
      // ===== 党建工作（保留子路由） =====
      {
        path: 'party',
        redirect: '/party/overview',
        children: [
          {
            path: 'overview',
            name: 'PartyOverview',
            component: () => import('@/views/party/PartyOverview.vue'),
            meta: { title: '党员概况', parentTitle: '党建工作' },
          },
          {
            path: 'members',
            name: 'PartyMembers',
            component: () => import('@/views/party/PartyMembers.vue'),
            meta: { title: '党员管理', parentTitle: '党建工作' },
          },
          {
            path: 'dues',
            name: 'PartyDues',
            component: () => import('@/views/party/PartyDues.vue'),
            meta: { title: '党费收缴', parentTitle: '党建工作' },
          },
          {
            path: 'meetings',
            name: 'PartyMeetings',
            component: () => import('@/views/party/PartyMeetings.vue'),
            meta: { title: '会议记录', parentTitle: '党建工作' },
          },
        ],
      },
      // ===== 村务工作（合并为一个页面） =====
      {
        path: 'village-affairs',
        name: 'VillageAffairs',
        component: () => import('@/views/VillageAffairs.vue'),
        meta: { title: '村务工作', icon: 'Document' },
      },
      // ===== 民政服务（子路由） =====
      {
        path: 'civil-services',
        redirect: '/civil-services/overview',
        children: [
          {
            path: 'overview',
            name: 'CivilOverview',
            component: () => import('@/views/civil/CivilOverview.vue'),
            meta: { title: '服务总览', parentTitle: '民政服务' },
          },
          {
            path: 'dibao',
            name: 'CivilDibao',
            component: () => import('@/views/civil/Dibao.vue'),
            meta: { title: '低保管理', parentTitle: '民政服务' },
          },
          {
            path: 'wubao',
            name: 'CivilWubao',
            component: () => import('@/views/civil/Wubao.vue'),
            meta: { title: '五保管理', parentTitle: '民政服务' },
          },
          {
            path: 'disabled',
            name: 'CivilDisabled',
            component: () => import('@/views/civil/Disabled.vue'),
            meta: { title: '残疾人管理', parentTitle: '民政服务' },
          },
          {
            path: 'temp-relief',
            name: 'CivilTempRelief',
            component: () => import('@/views/civil/TempRelief.vue'),
            meta: { title: '临时救助', parentTitle: '民政服务' },
          },
          {
            path: 'funeral',
            name: 'CivilFuneral',
            component: () => import('@/views/civil/Funeral.vue'),
            meta: { title: '丧葬补贴', parentTitle: '民政服务' },
          },
          {
            path: 'veteran',
            name: 'CivilVeteran',
            component: () => import('@/views/civil/Veteran.vue'),
            meta: { title: '退役军人', parentTitle: '民政服务' },
          },
          {
            path: 'medical',
            name: 'CivilMedical',
            component: () => import('@/views/civil/Medical.vue'),
            meta: { title: '医保管理', parentTitle: '民政服务' },
          },
          {
            path: 'agriculture',
            name: 'CivilAgriculture',
            component: () => import('@/views/civil/Agriculture.vue'),
            meta: { title: '惠农计划', parentTitle: '民政服务' },
          },
          {
            path: 'education',
            name: 'CivilEducation',
            component: () => import('@/views/civil/Education.vue'),
            meta: { title: '雨露计划', parentTitle: '民政服务' },
          },
        ],
      },
      // ===== 城建与国土（合并为一个页面，下拉筛选） =====
      {
        path: 'construction',
        name: 'Construction',
        component: () => import('@/views/Construction.vue'),
        meta: { title: '城建与国土', icon: 'HomeFilled' },
      },
      // ===== 综治概况（合并为一个页面，下拉筛选） =====
      {
        path: 'security-comprehensive',
        name: 'SecurityComprehensive',
        component: () => import('@/views/SecurityComprehensive.vue'),
        meta: { title: '综治概况', icon: 'Shield' },
      },
      // ===== 安全生产（合并为一个页面，下拉筛选） =====
      {
        path: 'safety',
        name: 'Safety',
        component: () => import('@/views/Security.vue'),
        meta: { title: '安全生产', icon: 'WarningFilled' },
      },
      // ===== 日常办公与诉求 =====
      {
        path: 'appeals',
        name: 'Appeals',
        component: () => import('@/views/OfficeAppeals.vue'),
        meta: { title: '日常办公与诉求', icon: 'ChatDotSquare' },
      },
      // ===== 财务管理（合并为一个页面，下拉筛选） =====
      {
        path: 'finance',
        name: 'Finance',
        component: () => import('@/views/Finance.vue'),
        meta: { title: '财务管理', icon: 'Money', roles: ['admin'] },
      },
      // ===== 系统管理（合并为一个页面，下拉筛选） =====
      {
        path: 'system',
        name: 'SystemManagement',
        component: () => import('@/views/SystemManagement.vue'),
        meta: { title: '系统管理', icon: 'Setting', roles: ['admin'] },
      },
      // ===== 数据导入（隐藏） =====
      {
        path: 'data-import',
        name: 'DataImport',
        component: () => import('@/views/DataImport.vue'),
        meta: { title: '数据导入', icon: 'Upload', roles: ['admin'], hidden: true },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, _from, next) => {
  const userStr = localStorage.getItem('rural_user')
  if (to.path !== '/login' && !userStr) {
    next('/login')
  } else if (to.path === '/login' && userStr) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router
