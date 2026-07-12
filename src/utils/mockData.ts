import type {
  Resident, PartyMember, PartyDue, PartyMeeting,
  TodoItem, Dispute, CivilService, Farmland,
  BuildingApplication, Mediation, Petition, KeyPerson,
  GridCell, SafetyCheck, FinanceRecord, CollectiveAsset,
  Appeal, User, OperationLog, SystemOverview, PopulationTrend
} from '@/types'

// ============ 模拟居民数据 ============
export const mockResidents: Resident[] = [
  { id: 1, naturalGroup: '一组', name: '张大山', idCard: '420101199001011234', phone: '13800138001', gender: '男', age: 45, birthDate: '1979-01-01', relationToHead: '户主', householdId: 'H001', isPartyMember: true, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '党员', education: '高中', occupation: '农民', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 2, naturalGroup: '一组', name: '李翠花', idCard: '420101199205022345', phone: '13800138002', gender: '女', age: 42, birthDate: '1982-05-02', relationToHead: '配偶', householdId: 'H001', isPartyMember: false, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '群众', education: '初中', occupation: '农民', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 3, naturalGroup: '一组', name: '张小明', idCard: '420101201503033456', phone: '', gender: '男', age: 9, birthDate: '2015-03-03', relationToHead: '之子', householdId: 'H001', isPartyMember: false, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: true, isWorkingAge: false, isPermanent: true, politicalStatus: '群众', education: '小学', occupation: '学生', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 4, naturalGroup: '一组', name: '王建国', idCard: '420101196801044567', phone: '13800138004', gender: '男', age: 56, birthDate: '1968-01-04', relationToHead: '户主', householdId: 'H002', isPartyMember: true, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: true, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '党员', education: '中专', occupation: '村干部', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 5, naturalGroup: '一组', name: '赵秀英', idCard: '420101194501055678', phone: '', gender: '女', age: 79, birthDate: '1945-01-05', relationToHead: '户主', householdId: 'H003', isPartyMember: true, isDibao: true, isWubao: false, isDisabled: false, isElderly: true, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: false, isPermanent: true, politicalStatus: '党员', education: '小学', occupation: '无', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 6, naturalGroup: '二组', name: '刘大伟', idCard: '420101198706067890', phone: '13800138006', gender: '男', age: 37, birthDate: '1987-06-06', relationToHead: '户主', householdId: 'H004', isPartyMember: false, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: true, isStudent: false, isWorkingAge: true, isPermanent: false, politicalStatus: '群众', education: '初中', occupation: '务工', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 7, naturalGroup: '二组', name: '陈小芳', idCard: '420101199007077890', phone: '13800138007', gender: '女', age: 34, birthDate: '1990-07-07', relationToHead: '配偶', householdId: 'H004', isPartyMember: false, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '群众', education: '初中', occupation: '农民', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 8, naturalGroup: '二组', name: '刘浩', idCard: '420101201809088901', phone: '', gender: '男', age: 6, birthDate: '2018-09-08', relationToHead: '之子', householdId: 'H004', isPartyMember: false, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: true, isWorkingAge: false, isPermanent: true, politicalStatus: '群众', education: '学前', occupation: '学生', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 9, naturalGroup: '二组', name: '杨光明', idCard: '420101197509099012', phone: '13800138009', gender: '男', age: 49, birthDate: '1975-09-09', relationToHead: '户主', householdId: 'H005', isPartyMember: true, isDibao: false, isWubao: false, isDisabled: true, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '党员', education: '高中', occupation: '个体户', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 10, naturalGroup: '三组', name: '周老太', idCard: '420101194210109023', phone: '', gender: '女', age: 82, birthDate: '1942-10-10', relationToHead: '户主', householdId: 'H006', isPartyMember: false, isDibao: false, isWubao: true, isDisabled: false, isElderly: true, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: false, isPermanent: true, politicalStatus: '群众', education: '无', occupation: '无', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 11, naturalGroup: '三组', name: '吴铁柱', idCard: '420101198311119034', phone: '13800138011', gender: '男', age: 41, birthDate: '1983-11-11', relationToHead: '户主', householdId: 'H007', isPartyMember: false, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: true, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '群众', education: '初中', occupation: '农民', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: 12, naturalGroup: '三组', name: '郑美丽', idCard: '420101199512129045', phone: '13800138012', gender: '女', age: 29, birthDate: '1995-12-12', relationToHead: '户主', householdId: 'H008', isPartyMember: true, isDibao: false, isWubao: false, isDisabled: false, isElderly: false, isVeteran: false, isMonitored: false, isMigrantWorker: false, isStudent: false, isWorkingAge: true, isPermanent: true, politicalStatus: '党员', education: '大学', occupation: '教师', status: '正常', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
]

// ============ 模拟党员数据 ============
export const mockPartyMembers: PartyMember[] = [
  { id: 1, residentId: 1, name: '张大山', naturalGroup: '一组', age: 45, joinPartyDate: '2005-06-01', partyAge: 19, partyDuty: '支部书记', isCommitteeMember: true, committeeRole: '支部书记', phone: '13800138001' },
  { id: 2, residentId: 4, name: '王建国', naturalGroup: '一组', age: 56, joinPartyDate: '2010-07-01', partyAge: 14, partyDuty: '支部委员', isCommitteeMember: true, committeeRole: '支部委员', phone: '13800138004' },
  { id: 3, residentId: 5, name: '赵秀英', naturalGroup: '一组', age: 79, joinPartyDate: '1970-06-01', partyAge: 54, partyDuty: '无', isCommitteeMember: false, committeeRole: '', phone: '' },
  { id: 4, residentId: 9, name: '杨光明', naturalGroup: '二组', age: 49, joinPartyDate: '2000-06-01', partyAge: 24, partyDuty: '党小组长', isCommitteeMember: false, committeeRole: '', phone: '13800138009' },
  { id: 5, residentId: 12, name: '郑美丽', naturalGroup: '三组', age: 29, joinPartyDate: '2018-06-01', partyAge: 6, partyDuty: '无', isCommitteeMember: false, committeeRole: '', phone: '13800138012' },
]

export const mockPartyDues: PartyDue[] = [
  { id: 1, memberId: 1, memberName: '张大山', amount: 120, dueDate: '2024-06-30', status: '已缴', paidDate: '2024-06-15' },
  { id: 2, memberId: 2, memberName: '王建国', amount: 96, dueDate: '2024-06-30', status: '已缴', paidDate: '2024-06-20' },
  { id: 3, memberId: 3, memberName: '赵秀英', amount: 60, dueDate: '2024-06-30', status: '未缴' },
  { id: 4, memberId: 4, memberName: '杨光明', amount: 108, dueDate: '2024-06-30', status: '已缴', paidDate: '2024-06-10' },
  { id: 5, memberId: 5, memberName: '郑美丽', amount: 72, dueDate: '2024-06-30', status: '未缴' },
]

export const mockPartyMeetings: PartyMeeting[] = [
  { id: 1, title: '第一季度党员大会', date: '2024-03-15', location: '村委会会议室', participants: 45, content: '传达上级文件精神，部署年度党建工作计划' },
  { id: 2, title: '七一主题党日活动', date: '2024-07-01', location: '村文化广场', participants: 52, content: '庆祝建党103周年，重温入党誓词' },
  { id: 3, title: '组织生活会', date: '2024-09-20', location: '村委会会议室', participants: 38, content: '开展批评与自我批评，民主评议党员' },
]

// ============ 模拟村务数据 ============
export const mockTodos: TodoItem[] = [
  { id: 1, title: '完成低保年度审核', priority: '高', deadline: '2024-12-31', status: '待处理', assignee: '王建国' },
  { id: 2, title: '组织村民代表大会', priority: '中', deadline: '2024-12-20', status: '处理中', assignee: '张大山' },
  { id: 3, title: '上报安全生产月报表', priority: '高', deadline: '2024-12-15', status: '待处理', assignee: '李文书' },
  { id: 4, title: '更新村务公开栏', priority: '低', deadline: '2024-12-25', status: '已完成', assignee: '陈会计' },
]

export const mockDisputes: Dispute[] = [
  { id: 1, title: '宅基地边界纠纷', parties: '张三 vs 李四', type: '土地纠纷', description: '两家宅基地边界划分存在争议', status: '待处理', createdAt: '2024-11-01' },
  { id: 2, title: '赡养老人纠纷', parties: '王五 vs 王六', type: '家庭纠纷', description: '兄弟俩关于赡养母亲的责任分配问题', status: '处理中', createdAt: '2024-11-10' },
  { id: 3, title: '农田灌溉用水纠纷', parties: '一组 vs 二组', type: '邻里纠纷', description: '两组村民因灌溉用水顺序产生矛盾', status: '已完成', createdAt: '2024-10-20', resolvedAt: '2024-11-05' },
]

// ============ 模拟民政数据 ============
export const mockCivilServices: CivilService[] = [
  { id: 1, residentId: 5, residentName: '赵秀英', idCard: '420101194501055678', serviceType: '["低保","医保"]', status: '享受中', startDate: '2020-01-01', amount: 450, remark: '农村低保A类' },
  { id: 2, residentId: 10, residentName: '周老太', idCard: '420101194210109023', serviceType: '["五保","医保"]', status: '享受中', startDate: '2018-01-01', amount: 800, remark: '分散供养' },
  { id: 3, residentId: 9, residentName: '杨光明', idCard: '420101197509099012', serviceType: '["残疾","医保"]', status: '享受中', startDate: '2022-06-01', amount: 200, remark: '肢体残疾三级' },
  { id: 4, residentId: 4, residentName: '王建国', idCard: '420101196801044567', serviceType: '["退役军人","医保"]', status: '享受中', startDate: '2023-01-01', amount: 300, remark: '优抚对象' },
  { id: 5, residentId: 1, residentName: '张大山', idCard: '420101199001011234', serviceType: '["医保","惠农计划"]', status: '享受中', startDate: '2024-01-01', amount: 150, remark: '城乡居民医保' },
  { id: 6, residentId: 6, residentName: '刘大伟', idCard: '420101198706067890', serviceType: '["临时救助","医保"]', status: '待审核', startDate: '2024-11-01', amount: 2000, remark: '因病致贫临时救助' },
]

// ============ 模拟城建数据 ============
export const mockFarmlands: Farmland[] = [
  { id: 1, plotNumber: '耕地-001', location: '一组东片区', area: 3.5, owner: '张大山', useType: '耕地', status: '自种' },
  { id: 2, plotNumber: '耕地-002', location: '一组西片区', area: 2.8, owner: '王建国', useType: '耕地', status: '流转' },
  { id: 3, plotNumber: '林地-001', location: '二组南山坡', area: 15, owner: '刘大伟', useType: '林地', status: '自种' },
]

export const mockBuildingApps: BuildingApplication[] = [
  { id: 1, applicant: '张大山', idCard: '420101199001011234', location: '一组老宅基地', area: 120, reason: '原房屋老旧需翻建', status: '已批准', applyDate: '2024-03-01', approveDate: '2024-03-20' },
  { id: 2, applicant: '刘大伟', idCard: '420101198706067890', location: '二组新村规划区', area: 100, reason: '分户需新建住房', status: '待审批', applyDate: '2024-11-15' },
]

// ============ 模拟综治数据 ============
export const mockMediations: Mediation[] = [
  { id: 1, caseNo: 'MZ2024001', parties: '张三 vs 李四', mediator: '王建国', type: '土地纠纷', description: '宅基地边界争议', status: '调解中', createdAt: '2024-11-01' },
  { id: 2, caseNo: 'MZ2024002', parties: '王五 vs 王六', mediator: '张大山', type: '家庭纠纷', description: '赡养老人问题', status: '已化解', createdAt: '2024-10-15', resolvedAt: '2024-10-30' },
]

export const mockPetitions: Petition[] = [
  { id: 1, petitioner: '张三', idCard: '420101197001011234', content: '反映邻居违章搭建影响采光', status: '处理中', createdAt: '2024-11-10' },
  { id: 2, petitioner: '李四', idCard: '420101197505022345', content: '申请低保未通过要求复核', status: '待处理', createdAt: '2024-11-20' },
]

export const mockKeyPersons: KeyPerson[] = [
  { id: 1, name: '吴铁柱', idCard: '420101198311119034', type: '刑满释放人员', risk: '中', description: '2023年刑满释放，需定期走访', controller: '王建国' },
  { id: 2, name: '周某', idCard: '420101197012129056', type: '精神障碍患者', risk: '高', description: '三级精神残疾，需监护人看护', controller: '张大山' },
]

export const mockGrids: GridCell[] = [
  { id: 1, gridName: '第一网格', gridLeader: '张大山', memberCount: 156, householdCount: 52, area: '一组区域' },
  { id: 2, gridName: '第二网格', gridLeader: '王建国', memberCount: 168, householdCount: 48, area: '二组区域' },
  { id: 3, gridName: '第三网格', gridLeader: '杨光明', memberCount: 145, householdCount: 45, area: '三组区域' },
]

// ============ 模拟安全生产数据 ============
export const mockSafetyChecks: SafetyCheck[] = [
  { id: 1, checkType: '食品安全', location: '村小卖部', description: '检查食品保质期及卫生状况', status: '已完成', severity: '一般', createdAt: '2024-11-01', resolvedAt: '2024-11-01' },
  { id: 2, checkType: '安全生产', location: '村加工厂', description: '检查消防设施及用电安全', status: '待处理', severity: '严重', createdAt: '2024-11-15' },
  { id: 3, checkType: '防汛', location: '村水库', description: '检查水库水位及堤坝安全', status: '处理中', severity: '一般', createdAt: '2024-11-10' },
  { id: 4, checkType: '隐患排查', location: '村主干道', description: '道路边坡塌方隐患', status: '待处理', severity: '特别严重', createdAt: '2024-11-18' },
]

// ============ 模拟财务数据 ============
export const mockFinanceRecords: FinanceRecord[] = [
  { id: 1, type: '收入', category: '上级拨款', amount: 50000, date: '2024-11-01', payerOrPayee: '镇政府', description: '第四季度办公经费', handler: '陈会计' },
  { id: 2, type: '支出', category: '办公费用', amount: 3500, date: '2024-11-05', payerOrPayee: '文具店', description: '购买办公用品', handler: '陈会计' },
  { id: 3, type: '收入', category: '集体收入', amount: 12000, date: '2024-11-10', payerOrPayee: '土地承包户', description: '集体土地承包费', handler: '陈会计' },
  { id: 4, type: '支出', category: '公益支出', amount: 8000, date: '2024-11-15', payerOrPayee: '施工队', description: '村道路灯维修', handler: '陈会计' },
  { id: 5, type: '支出', category: '福利支出', amount: 2000, date: '2024-11-20', payerOrPayee: '困难户', description: '临时救助金', handler: '陈会计' },
]

export const mockCollectiveAssets: CollectiveAsset[] = [
  { id: 1, name: '村集体办公楼', type: '房屋建筑', value: 800000, location: '村委会', status: '正常', manager: '张大山' },
  { id: 2, name: '村加工厂设备', type: '机械设备', value: 200000, location: '村加工厂', status: '出租', manager: '王建国' },
  { id: 3, name: '村集体林地', type: '土地', value: 500000, location: '南山坡', status: '正常', manager: '杨光明' },
]

// ============ 模拟村民诉求 ============
export const mockAppeals: Appeal[] = [
  { id: 1, residentName: '张三', phone: '13800138001', content: '家门口路灯不亮，影响夜间出行', type: '基础设施', status: '已办结', createdAt: '2024-11-01', resolvedAt: '2024-11-05', result: '已安排电工维修' },
  { id: 2, residentName: '李四', phone: '13800138002', content: '申请办理宅基地使用权证', type: '土地房产', status: '处理中', createdAt: '2024-11-10' },
  { id: 3, residentName: '王五', phone: '13800138003', content: '反映邻居家狗扰民', type: '邻里纠纷', status: '待处理', createdAt: '2024-11-20' },
]

// ============ 模拟用户数据 ============
export const mockUsers: User[] = [
  { id: 1, username: 'admin', password: 'admin123', realName: '管理员', role: 'admin', phone: '13800000000', status: '启用', lastLogin: '2024-11-20 08:30:00' },
  { id: 2, username: 'zhangds', password: '123456', realName: '张大山', role: 'user', phone: '13800138001', status: '启用', lastLogin: '2024-11-19 09:00:00' },
  { id: 3, username: 'wangjg', password: '123456', realName: '王建国', role: 'user', phone: '13800138004', status: '启用', lastLogin: '2024-11-18 10:00:00' },
]

export const mockOperationLogs: OperationLog[] = [
  { id: 1, userId: 1, username: 'admin', action: '登录系统', module: '系统管理', detail: '用户登录', ip: '192.168.1.1', createdAt: '2024-11-20 08:30:00' },
  { id: 2, userId: 2, username: 'zhangds', action: '新增居民', module: '居民管理', detail: '新增居民张三', ip: '192.168.1.2', createdAt: '2024-11-19 09:15:00' },
  { id: 3, userId: 1, username: 'admin', action: '修改角色', module: '权限管理', detail: '修改用户角色', ip: '192.168.1.1', createdAt: '2024-11-18 14:00:00' },
]

// ============ 系统概览 ============
export const mockSystemOverview: SystemOverview = {
  totalHouseholds: 8,
  totalPopulation: 12,
  maleCount: 7,
  femaleCount: 5,
  elderlyCount: 2,
  permanentCount: 10,
  migrantWorkerCount: 1,
  studentCount: 2,
  workingAgeCount: 8,
  partyMemberCount: 5,
  dibaoCount: 1,
  wubaoCount: 1,
  disabledCount: 1,
  veteranCount: 1,
}

// ============ 月度人口变动趋势 ============
export const mockPopulationTrends: PopulationTrend[] = [
  { month: '2024-01', births: 1, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-02', births: 0, deaths: 0, moveIn: 1, moveOut: 0 },
  { month: '2024-03', births: 0, deaths: 1, moveIn: 0, moveOut: 1 },
  { month: '2024-04', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-05', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-06', births: 0, deaths: 0, moveIn: 0, moveOut: 1 },
  { month: '2024-07', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-08', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-09', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-10', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-11', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
  { month: '2024-12', births: 0, deaths: 0, moveIn: 0, moveOut: 0 },
]

// ============ 自然组列表 ============
export const naturalGroups = ['一组', '二组', '三组', '四组', '五组']
