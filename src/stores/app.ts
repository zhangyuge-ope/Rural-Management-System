import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  Resident, PartyMember, PartyDue, PartyMeeting,
  TodoItem, Dispute, CivilService, Farmland,
  BuildingApplication, Mediation, Petition, KeyPerson,
  GridCell, SafetyCheck, FinanceRecord, CollectiveAsset,
  Appeal, User, OperationLog, SystemOverview, PopulationTrend
} from '@/types'

const API_BASE = '/api'

async function fetchAPI(path: string, options?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const result = await res.json()
  if (!result.success) throw new Error(result.message || '请求失败')
  return result.data
}

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)

  // ============ 居民数据 ============
  const residents = ref<Resident[]>([])
  const searchKeyword = ref('')
  const systemOverview = ref<SystemOverview>({
    totalHouseholds: 0, totalPopulation: 0, maleCount: 0, femaleCount: 0,
    elderlyCount: 0, permanentCount: 0, migrantWorkerCount: 0,
    studentCount: 0, workingAgeCount: 0, partyMemberCount: 0,
    dibaoCount: 0, wubaoCount: 0, disabledCount: 0, veteranCount: 0,
  })
  const populationTrends = ref<PopulationTrend[]>([])

  // ============ 党建数据 ============
  const partyMembers = ref<PartyMember[]>([])
  const partyDues = ref<PartyDue[]>([])
  const partyMeetings = ref<PartyMeeting[]>([])

  // ============ 村务数据 ============
  const todos = ref<TodoItem[]>([])
  const disputes = ref<Dispute[]>([])

  // ============ 民政数据 ============
  const civilServices = ref<CivilService[]>([])

  // ============ 城建数据 ============
  const farmlands = ref<Farmland[]>([])
  const buildingApps = ref<BuildingApplication[]>([])

  // ============ 综治数据 ============
  const mediations = ref<Mediation[]>([])
  const petitions = ref<Petition[]>([])
  const keyPersons = ref<KeyPerson[]>([])
  const grids = ref<GridCell[]>([])

  // ============ 安全生产 ============
  const safetyChecks = ref<SafetyCheck[]>([])

  // ============ 财务数据 ============
  const financeRecords = ref<FinanceRecord[]>([])
  const collectiveAssets = ref<CollectiveAsset[]>([])

  // ============ 诉求数据 ============
  const appeals = ref<Appeal[]>([])

  // ============ 系统数据 ============
  const users = ref<User[]>([])
  const operationLogs = ref<OperationLog[]>([])

  // ============ 自然组 ============
  const groups = ref<string[]>([])
  const residentGroups = ref<any[]>([])

  // ============ 计算属性 ============
  const partyMemberCount = computed(() => partyMembers.value.length)
  const residentCount = computed(() => residents.value.length)
  const householdCount = computed(() => {
    const set = new Set(residents.value.filter(r => r.status === '正常').map(r => r.householdId))
    return set.size
  })

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  // ============ 数据加载 ============
  async function loadResidents() {
    let url = '/residents?pageSize=1000'
    if (searchKeyword.value) {
      url += `&search=${encodeURIComponent(searchKeyword.value)}`
    }
    const result = await fetchAPI(url)
    residents.value = result.list || result
    recalcOverview()
  }
  async function loadPartyMembers() { partyMembers.value = await fetchAPI('/party/members') }
  async function loadPartyDues() { partyDues.value = await fetchAPI('/party/dues') }
  async function loadPartyMeetings() { partyMeetings.value = await fetchAPI('/party/meetings') }
  async function loadTodos() { todos.value = await fetchAPI('/todos') }
  async function addTodo(data: any) {
    await fetchAPI('/todos', { method: 'POST', body: JSON.stringify(data) })
    await loadTodos()
  }
  async function updateTodo(id: number, data: any) {
    await fetchAPI(`/todos/${id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadTodos()
  }
  async function deleteTodo(id: number) {
    await fetchAPI(`/todos/${id}`, { method: 'DELETE' })
    await loadTodos()
  }
  async function loadDisputes() { disputes.value = await fetchAPI('/disputes') }
  async function loadCivilServices() {
    // Load all civil services (serviceType is JSON array string)
    const result = await fetchAPI('/civil').catch(() => [])
    civilServices.value = result
  }
  async function loadFarmlands() { farmlands.value = await fetchAPI('/farmlands') }
  async function loadBuildingApps() { buildingApps.value = await fetchAPI('/building-apps') }
  async function loadMediations() { mediations.value = await fetchAPI('/mediations') }
  async function loadPetitions() { petitions.value = await fetchAPI('/petitions') }
  async function loadKeyPersons() { keyPersons.value = await fetchAPI('/key-persons') }
  async function loadGrids() { grids.value = await fetchAPI('/grids') }
  async function loadSafetyChecks() { safetyChecks.value = await fetchAPI('/safety-checks') }
  async function loadFinanceRecords() { financeRecords.value = await fetchAPI('/finance/records') }
  async function loadCollectiveAssets() { collectiveAssets.value = await fetchAPI('/finance/assets') }
  async function loadAppeals() { appeals.value = await fetchAPI('/appeals') }
  async function loadUsers() { users.value = await fetchAPI('/users') }
  async function loadOperationLogs() { operationLogs.value = await fetchAPI('/logs') }
  async function loadGroups() {
    // Get groups from residents
    const result = await fetchAPI('/residents?pageSize=1000')
    const list = result.list || result
    const g = new Set<string>()
    list.forEach((r: any) => { if (r.naturalGroup) g.add(r.naturalGroup) })
    groups.value = Array.from(g).sort()
  }
  async function loadResidentGroups() {
    const result = await fetchAPI('/residents?pageSize=1000')
    const list = result.list || result
    const groupMap = new Map<string, any>()
    list.forEach((r: any) => {
      if (!groupMap.has(r.naturalGroup)) {
        groupMap.set(r.naturalGroup, { name: r.naturalGroup, memberCount: 0 })
      }
      groupMap.get(r.naturalGroup).memberCount++
    })
    residentGroups.value = Array.from(groupMap.values())
  }
  async function loadPopulationTrends() {
    // Generate mock trends based on resident data
    const months = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']
    populationTrends.value = months.map((month, i) => ({
      month,
      births: Math.floor(Math.random() * 3),
      deaths: Math.floor(Math.random() * 2),
      moveIn: Math.floor(Math.random() * 4),
      moveOut: Math.floor(Math.random() * 3),
    }))
  }
  async function loadSystemOverview() {
    systemOverview.value = await fetchAPI('/system/overview')
  }


  async function loadAllData() {
    try {
      await Promise.all([
        loadResidents(), loadPartyMembers(), loadPartyDues(), loadPartyMeetings(),
        loadTodos(), loadDisputes(), loadCivilServices(), loadFarmlands(),
        loadBuildingApps(), loadMediations(), loadPetitions(), loadKeyPersons(),
        loadGrids(), loadSafetyChecks(), loadFinanceRecords(), loadCollectiveAssets(),
        loadAppeals(), loadUsers(), loadOperationLogs(), loadGroups(),
        loadResidentGroups(), loadPopulationTrends(), loadSystemOverview(),
      ])
    } catch (e) {
      console.error('加载数据失败:', e)
    }
  }

  // ============ CRUD 操作 ============
  async function addResident(resident: any) {
    await fetchAPI('/residents', {
      method: 'POST',
      body: JSON.stringify(resident),
    })
    await loadResidents()
  }

  async function updateResident(resident: any) {
    await fetchAPI(`/residents/${resident.id}`, {
      method: 'PUT',
      body: JSON.stringify(resident),
    })
    await loadResidents()
  }

  async function deleteResident(id: number) {
    await fetchAPI(`/residents/${id}`, { method: 'DELETE' })
    await loadResidents()
  }

  async function addCivilService(service: any) {
    await fetchAPI('/civil', {
      method: 'POST',
      body: JSON.stringify(service),
    })
    await loadCivilServices()
  }

  async function updateCivilService(service: any) {
    await fetchAPI(`/civil/${service.id}`, {
      method: 'PUT',
      body: JSON.stringify(service),
    })
    await loadCivilServices()
  }

  async function deleteCivilService(id: number) {
    await fetchAPI(`/civil/${id}`, { method: 'DELETE' })
    await loadCivilServices()
  }

  // ============ 城建 CRUD ============
  async function addFarmland(data: any) {
    await fetchAPI('/farmlands', { method: 'POST', body: JSON.stringify(data) })
    await loadFarmlands()
  }
  async function updateFarmland(data: any) {
    await fetchAPI(`/farmlands/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadFarmlands()
  }
  async function deleteFarmland(id: number) {
    await fetchAPI(`/farmlands/${id}`, { method: 'DELETE' })
    await loadFarmlands()
  }
  async function addBuildingApp(data: any) {
    await fetchAPI('/building-apps', { method: 'POST', body: JSON.stringify(data) })
    await loadBuildingApps()
  }
  async function updateBuildingApp(data: any) {
    await fetchAPI(`/building-apps/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadBuildingApps()
  }
  async function deleteBuildingApp(id: number) {
    await fetchAPI(`/building-apps/${id}`, { method: 'DELETE' })
    await loadBuildingApps()
  }

  // ============ 综治 CRUD ============
  async function addMediation(data: any) {
    await fetchAPI('/mediations', { method: 'POST', body: JSON.stringify(data) })
    await loadMediations()
  }
  async function updateMediation(data: any) {
    await fetchAPI(`/mediations/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadMediations()
  }
  async function deleteMediation(id: number) {
    await fetchAPI(`/mediations/${id}`, { method: 'DELETE' })
    await loadMediations()
  }
  async function addPetition(data: any) {
    await fetchAPI('/petitions', { method: 'POST', body: JSON.stringify(data) })
    await loadPetitions()
  }
  async function updatePetition(data: any) {
    await fetchAPI(`/petitions/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadPetitions()
  }
  async function deletePetition(id: number) {
    await fetchAPI(`/petitions/${id}`, { method: 'DELETE' })
    await loadPetitions()
  }
  async function addKeyPerson(data: any) {
    await fetchAPI('/key-persons', { method: 'POST', body: JSON.stringify(data) })
    await loadKeyPersons()
  }
  async function updateKeyPerson(data: any) {
    await fetchAPI(`/key-persons/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadKeyPersons()
  }
  async function deleteKeyPerson(id: number) {
    await fetchAPI(`/key-persons/${id}`, { method: 'DELETE' })
    await loadKeyPersons()
  }
  async function addGrid(data: any) {
    await fetchAPI('/grids', { method: 'POST', body: JSON.stringify(data) })
    await loadGrids()
  }
  async function updateGrid(data: any) {
    await fetchAPI(`/grids/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadGrids()
  }
  async function deleteGrid(id: number) {
    await fetchAPI(`/grids/${id}`, { method: 'DELETE' })
    await loadGrids()
  }

  // ============ 安全生产 CRUD ============
  async function addSafetyCheck(data: any) {
    await fetchAPI('/safety-checks', { method: 'POST', body: JSON.stringify(data) })
    await loadSafetyChecks()
  }
  async function updateSafetyCheck(data: any) {
    await fetchAPI(`/safety-checks/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadSafetyChecks()
  }
  async function deleteSafetyCheck(id: number) {
    await fetchAPI(`/safety-checks/${id}`, { method: 'DELETE' })
    await loadSafetyChecks()
  }

  // ============ 财务 CRUD ============
  async function addFinanceRecord(data: any) {
    await fetchAPI('/finance/records', { method: 'POST', body: JSON.stringify(data) })
    await loadFinanceRecords()
  }
  async function updateFinanceRecord(data: any) {
    await fetchAPI(`/finance/records/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadFinanceRecords()
  }
  async function deleteFinanceRecord(id: number) {
    await fetchAPI(`/finance/records/${id}`, { method: 'DELETE' })
    await loadFinanceRecords()
  }
  async function addCollectiveAsset(data: any) {
    await fetchAPI('/finance/assets', { method: 'POST', body: JSON.stringify(data) })
    await loadCollectiveAssets()
  }

  // ============ 用户 CRUD ============
  async function addUser(data: any) {
    await fetchAPI('/users', { method: 'POST', body: JSON.stringify(data) })
    await loadUsers()
  }
  async function updateUser(data: any) {
    await fetchAPI(`/users/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadUsers()
  }
  async function deleteUser(id: number) {
    await fetchAPI(`/users/${id}`, { method: 'DELETE' })
    await loadUsers()
  }

  // ============ 诉求 CRUD ============
  async function addAppeal(data: any) {
    await fetchAPI('/appeals', { method: 'POST', body: JSON.stringify(data) })
    await loadAppeals()
  }
  async function updateAppeal(data: any) {
    await fetchAPI(`/appeals/${data.id}`, { method: 'PUT', body: JSON.stringify(data) })
    await loadAppeals()
  }

  function recalcOverview() {
    const active = residents.value.filter(r => r.status === '正常')
    systemOverview.value = {
      totalHouseholds: new Set(active.map(r => r.householdId)).size,
      totalPopulation: active.length,
      maleCount: active.filter(r => r.gender === '男').length,
      femaleCount: active.filter(r => r.gender === '女').length,
      elderlyCount: active.filter(r => r.isElderly).length,
      permanentCount: active.filter(r => r.isPermanent).length,
      migrantWorkerCount: active.filter(r => r.isMigrantWorker).length,
      studentCount: active.filter(r => r.isStudent).length,
      workingAgeCount: active.filter(r => r.isWorkingAge).length,
      partyMemberCount: active.filter(r => r.isPartyMember).length,
      dibaoCount: active.filter(r => r.isDibao).length,
      wubaoCount: active.filter(r => r.isWubao).length,
      disabledCount: active.filter(r => r.isDisabled).length,
      veteranCount: active.filter(r => r.isVeteran).length,
    }
  }

  return {
    sidebarCollapsed, toggleSidebar,
    residents, searchKeyword, systemOverview, populationTrends,
    partyMembers, partyDues, partyMeetings,
    todos, disputes,
    civilServices,
    farmlands, buildingApps,
    mediations, petitions, keyPersons, grids,
    safetyChecks,
    financeRecords, collectiveAssets,
    appeals,
    users, operationLogs,
    groups, residentGroups,
    partyMemberCount, residentCount, householdCount,
    loadAllData, loadResidents, loadPartyMembers, loadPartyDues, loadPartyMeetings,
    loadTodos, loadDisputes, loadCivilServices, loadFarmlands,
    loadBuildingApps, loadMediations, loadPetitions, loadKeyPersons,
    loadGrids, loadSafetyChecks, loadFinanceRecords, loadCollectiveAssets,
    loadAppeals, loadUsers, loadOperationLogs, loadGroups,
    loadResidentGroups, loadPopulationTrends, loadSystemOverview,
    addTodo, updateTodo, deleteTodo,
    addResident, updateResident, deleteResident,
    addCivilService, updateCivilService, deleteCivilService,
    addFarmland, updateFarmland, deleteFarmland,
    addBuildingApp, updateBuildingApp, deleteBuildingApp,
    addMediation, updateMediation, deleteMediation,
    addPetition, updatePetition, deletePetition,
    addKeyPerson, updateKeyPerson, deleteKeyPerson,
    addGrid, updateGrid, deleteGrid,
    addSafetyCheck, updateSafetyCheck, deleteSafetyCheck,
    addFinanceRecord, updateFinanceRecord, deleteFinanceRecord,
    addCollectiveAsset,
    addUser, updateUser, deleteUser,
    addAppeal, updateAppeal,
    recalcOverview,
  }
})


