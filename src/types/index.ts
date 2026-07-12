// ============ 居民相关类型 ============
export interface Resident {
  id: number
  naturalGroup: string      // 自然组
  name: string              // 姓名
  idCard: string            // 身份证号
  phone: string             // 手机号
  gender: '男' | '女'
  age: number
  birthDate: string
  relationToHead: string    // 与户主关系
  householdId: string       // 户号
  isPartyMember: boolean    // 党员
  isDibao: boolean          // 低保
  isWubao: boolean          // 五保
  isDisabled: boolean       // 残疾
  isElderly: boolean        // 老年(60+)
  isVeteran: boolean        // 退役
  isMonitored: boolean      // 监测
  isMigrantWorker: boolean  // 外出务工
  isStudent: boolean        // 在校学生
  isWorkingAge: boolean     // 劳动年龄(16-59)
  isPermanent: boolean      // 常住人口
  politicalStatus: string   // 政治面貌: 党员/团员/群众
  education: string         // 学历
  occupation: string        // 职业
  status: '正常' | '迁出' | '死亡'
  createdAt: string
  updatedAt: string
}

// ============ 党员相关类型 ============
export interface PartyMember {
  id: number
  residentId: number
  name: string
  naturalGroup: string
  age: number               // 年龄
  joinPartyDate: string     // 入党日期
  partyAge: number          // 党龄
  partyDuty: string         // 党内职务
  isCommitteeMember: boolean // 三委成员
  committeeRole: string     // 三委职务
  phone: string
}

export interface PartyDue {
  id: number
  memberId: number
  memberName: string
  amount: number
  dueDate: string
  status: '已缴' | '未缴'
  paidDate?: string
}

export interface PartyMeeting {
  id: number
  title: string
  date: string
  location: string
  participants: number
  content: string
}

// ============ 村务相关类型 ============
export interface TodoItem {
  id: number
  title: string
  priority: '高' | '中' | '低'
  deadline: string
  status: '待处理' | '处理中' | '已完成'
  assignee: string
}

export interface Dispute {
  id: number
  title: string
  parties: string
  type: string
  description: string
  status: '待处理' | '处理中' | '已完成'
  createdAt: string
  resolvedAt?: string
}

// ============ 民政相关类型 ============
/** 所有可用的民政服务类型 */
export const CIVIL_SERVICE_TYPES = ['低保', '五保', '残疾', '临时救助', '丧葬补贴', '退役军人', '医保', '惠农计划', '雨露计划'] as const
export type CivilServiceType = typeof CIVIL_SERVICE_TYPES[number]

export interface CivilService {
  id: number
  residentId?: number
  residentName: string
  idCard: string
  /** 服务类型，支持多选，存储为JSON数组字符串，如 '["低保","医保"]' */
  serviceType: string
  status: '享受中' | '已停止' | '待审核' | '已完成' | '已参保' | '未参保'
  startDate: string
  endDate?: string
  amount?: number
  remark?: string
}

/** 解析 serviceType 为数组 */
export function parseServiceTypes(serviceType: string): string[] {
  try {
    const parsed = JSON.parse(serviceType)
    return Array.isArray(parsed) ? parsed : [serviceType]
  } catch {
    return serviceType ? [serviceType] : []
  }
}

/** 将数组序列化为 serviceType 存储字符串 */
export function stringifyServiceTypes(types: string[]): string {
  return JSON.stringify([...new Set(types.filter(Boolean))])
}

// ============ 城建相关类型 ============
export interface Farmland {
  id: number
  plotNumber: string
  location: string
  area: number            // 亩
  owner: string
  useType: string         // 耕地/林地/宅基地
  status: string
}

export interface BuildingApplication {
  id: number
  applicant: string
  idCard: string
  location: string
  area: number
  reason: string
  status: '待审批' | '已批准' | '已驳回'
  applyDate: string
  approveDate?: string
}

// ============ 综治相关类型 ============
export interface Mediation {
  id: number
  caseNo: string
  parties: string
  mediator: string
  type: string
  description: string
  status: '待调解' | '调解中' | '已化解'
  createdAt: string
  resolvedAt?: string
}

export interface Petition {
  id: number
  petitioner: string
  idCard: string
  content: string
  status: '待处理' | '处理中' | '已办结'
  createdAt: string
  result?: string
}

export interface KeyPerson {
  id: number
  name: string
  idCard: string
  type: string
  risk: '高' | '中' | '低'
  description: string
  controller: string
}

export interface GridCell {
  id: number
  gridName: string
  gridLeader: string
  memberCount: number
  householdCount: number
  area: string
}

// ============ 安全生产相关类型 ============
export interface SafetyCheck {
  id: number
  checkType: '食品安全' | '安全生产' | '打非治违' | '防汛' | '隐患排查'
  location: string
  description: string
  status: '待处理' | '处理中' | '已完成'
  severity: '一般' | '严重' | '特别严重'
  createdAt: string
  resolvedAt?: string
}

// ============ 财务相关类型 ============
export interface FinanceRecord {
  id: number
  type: '收入' | '支出'
  category: string
  amount: number
  date: string
  payerOrPayee: string
  description: string
  handler: string
}

export interface CollectiveAsset {
  id: number
  name: string
  type: string
  value: number
  location: string
  status: '正常' | '出租' | '处置'
  manager: string
}

// ============ 村民诉求 ============
export interface Appeal {
  id: number
  residentName: string
  phone: string
  content: string
  type: string
  status: '待处理' | '处理中' | '已办结'
  createdAt: string
  resolvedAt?: string
  result?: string
}

// ============ 用户与权限 ============
export interface User {
  id: number
  username: string
  password?: string
  realName: string
  role: 'admin' | 'user'
  phone: string
  avatar?: string
  status: '启用' | '禁用'
  lastLogin?: string
}

export interface OperationLog {
  id: number
  userId: number
  username: string
  action: string
  module: string
  detail: string
  ip: string
  createdAt: string
}

// ============ 系统概览 ============
export interface SystemOverview {
  totalHouseholds: number
  totalPopulation: number
  maleCount: number
  femaleCount: number
  elderlyCount: number
  permanentCount: number
  migrantWorkerCount: number
  studentCount: number
  workingAgeCount: number
  partyMemberCount: number
  dibaoCount: number
  wubaoCount: number
  disabledCount: number
  veteranCount: number
}

// ============ 月度人口变动 ============
export interface PopulationTrend {
  month: string
  births: number
  deaths: number
  moveIn: number
  moveOut: number
}
