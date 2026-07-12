const Database = require('better-sqlite3')
const path = require('path')

const DB_PATH = path.join(__dirname, 'rural_governance.db')

let db

function getDatabase() {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    initTables()
    seedData()
  }
  return db
}

function initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS residents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      naturalGroup TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL,
      idCard TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      gender TEXT NOT NULL DEFAULT '男',
      age INTEGER NOT NULL DEFAULT 0,
      birthDate TEXT NOT NULL DEFAULT '',
      relationToHead TEXT NOT NULL DEFAULT '',
      householdId TEXT NOT NULL DEFAULT '',
      isPartyMember INTEGER NOT NULL DEFAULT 0,
      isDibao INTEGER NOT NULL DEFAULT 0,
      isWubao INTEGER NOT NULL DEFAULT 0,
      isDisabled INTEGER NOT NULL DEFAULT 0,
      isElderly INTEGER NOT NULL DEFAULT 0,
      isVeteran INTEGER NOT NULL DEFAULT 0,
      isMonitored INTEGER NOT NULL DEFAULT 0,
      isMigrantWorker INTEGER NOT NULL DEFAULT 0,
      isStudent INTEGER NOT NULL DEFAULT 0,
      isWorkingAge INTEGER NOT NULL DEFAULT 0,
      isPermanent INTEGER NOT NULL DEFAULT 0,
      politicalStatus TEXT NOT NULL DEFAULT '群众',
      education TEXT NOT NULL DEFAULT '',
      occupation TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '正常',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS party_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      residentId INTEGER,
      name TEXT NOT NULL,
      naturalGroup TEXT NOT NULL DEFAULT '',
      age INTEGER NOT NULL DEFAULT 0,
      joinPartyDate TEXT NOT NULL DEFAULT '',
      partyAge INTEGER NOT NULL DEFAULT 0,
      partyDuty TEXT NOT NULL DEFAULT '',
      isCommitteeMember INTEGER NOT NULL DEFAULT 0,
      committeeRole TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS party_dues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      memberId INTEGER NOT NULL,
      memberName TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0,
      dueDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT '未缴',
      paidDate TEXT
    );

    CREATE TABLE IF NOT EXISTS party_meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      participants INTEGER NOT NULL DEFAULT 0,
      content TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS civil_services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      residentId INTEGER,
      residentName TEXT NOT NULL,
      idCard TEXT NOT NULL DEFAULT '',
      serviceType TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT '享受中',
      startDate TEXT NOT NULL DEFAULT '',
      endDate TEXT,
      amount REAL DEFAULT 0,
      remark TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT '中',
      deadline TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待处理',
      assignee TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS disputes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      parties TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待处理',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      resolvedAt TEXT
    );

    CREATE TABLE IF NOT EXISTS farmlands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      plotNumber TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      area REAL NOT NULL DEFAULT 0,
      owner TEXT NOT NULL DEFAULT '',
      useType TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '正常'
    );

    CREATE TABLE IF NOT EXISTS building_apps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      applicant TEXT NOT NULL,
      idCard TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      area REAL NOT NULL DEFAULT 0,
      reason TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待审批',
      applyDate TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      approveDate TEXT
    );

    CREATE TABLE IF NOT EXISTS mediations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      caseNo TEXT NOT NULL,
      parties TEXT NOT NULL DEFAULT '',
      mediator TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待调解',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      resolvedAt TEXT
    );

    CREATE TABLE IF NOT EXISTS petitions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      petitioner TEXT NOT NULL,
      idCard TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待处理',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      result TEXT
    );

    CREATE TABLE IF NOT EXISTS key_persons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      idCard TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      risk TEXT NOT NULL DEFAULT '低',
      description TEXT NOT NULL DEFAULT '',
      controller TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS grids (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gridName TEXT NOT NULL,
      gridLeader TEXT NOT NULL DEFAULT '',
      memberCount INTEGER NOT NULL DEFAULT 0,
      householdCount INTEGER NOT NULL DEFAULT 0,
      area TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS safety_checks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      checkType TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待处理',
      severity TEXT NOT NULL DEFAULT '一般',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      resolvedAt TEXT
    );

    CREATE TABLE IF NOT EXISTS finance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      amount REAL NOT NULL DEFAULT 0,
      date TEXT NOT NULL DEFAULT '',
      payerOrPayee TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      handler TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS collective_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT '',
      value REAL NOT NULL DEFAULT 0,
      location TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '正常',
      manager TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS appeals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      residentName TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '待处理',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      resolvedAt TEXT,
      result TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      realName TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      phone TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT '启用',
      lastLogin TEXT
    );

    CREATE TABLE IF NOT EXISTS operation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      username TEXT NOT NULL,
      action TEXT NOT NULL,
      module TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      ip TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    );
  `)
}

function seedData() {
  const count = db.prepare('SELECT COUNT(*) as c FROM residents').get()
  if (count.c > 0) return

  const insertResident = db.prepare(`INSERT INTO residents (naturalGroup, name, idCard, phone, gender, age, birthDate, relationToHead, householdId, isPartyMember, isDibao, isWubao, isDisabled, isElderly, isVeteran, isMonitored, isMigrantWorker, isStudent, isWorkingAge, isPermanent, politicalStatus, education, occupation, status) VALUES (@naturalGroup, @name, @idCard, @phone, @gender, @age, @birthDate, @relationToHead, @householdId, @isPartyMember, @isDibao, @isWubao, @isDisabled, @isElderly, @isVeteran, @isMonitored, @isMigrantWorker, @isStudent, @isWorkingAge, @isPermanent, @politicalStatus, @education, @occupation, @status)`)

  const residents = [
    { naturalGroup: '第一组', name: '张建国', idCard: '110101198001011234', phone: '13800138001', gender: '男', age: 44, birthDate: '1980-01-01', relationToHead: '户主', householdId: 'H001', isPartyMember: 1, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '党员', education: '高中', occupation: '农民', status: '正常' },
    { naturalGroup: '第一组', name: '王秀英', idCard: '110101198203051256', phone: '13800138002', gender: '女', age: 42, birthDate: '1982-03-05', relationToHead: '配偶', householdId: 'H001', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '群众', education: '初中', occupation: '农民', status: '正常' },
    { naturalGroup: '第一组', name: '张小明', idCard: '110101201005011234', phone: '', gender: '男', age: 14, birthDate: '2010-05-01', relationToHead: '儿子', householdId: 'H001', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 1, isWorkingAge: 0, isPermanent: 1, politicalStatus: '群众', education: '初中', occupation: '学生', status: '正常' },
    { naturalGroup: '第二组', name: '李明华', idCard: '110101197506152345', phone: '13800138003', gender: '男', age: 49, birthDate: '1975-06-15', relationToHead: '户主', householdId: 'H002', isPartyMember: 1, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 1, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '党员', education: '大专', occupation: '村干部', status: '正常' },
    { naturalGroup: '第二组', name: '赵丽', idCard: '110101197808203456', phone: '13800138004', gender: '女', age: 46, birthDate: '1978-08-20', relationToHead: '配偶', householdId: 'H002', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 1, isStudent: 0, isWorkingAge: 1, isPermanent: 0, politicalStatus: '群众', education: '初中', occupation: '务工', status: '正常' },
    { naturalGroup: '第二组', name: '李强', idCard: '110101200103154567', phone: '', gender: '男', age: 23, birthDate: '2001-03-15', relationToHead: '儿子', householdId: 'H002', isPartyMember: 1, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 1, isWorkingAge: 1, isPermanent: 1, politicalStatus: '党员', education: '大学', occupation: '学生', status: '正常' },
    { naturalGroup: '第三组', name: '王德福', idCard: '110101195010014567', phone: '13800138005', gender: '男', age: 74, birthDate: '1950-10-01', relationToHead: '户主', householdId: 'H003', isPartyMember: 1, isDibao: 1, isWubao: 0, isDisabled: 0, isElderly: 1, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 0, isPermanent: 1, politicalStatus: '党员', education: '小学', occupation: '农民', status: '正常' },
    { naturalGroup: '第三组', name: '刘桂芳', idCard: '110101195205023456', phone: '13800138006', gender: '女', age: 72, birthDate: '1952-05-02', relationToHead: '配偶', householdId: 'H003', isPartyMember: 0, isDibao: 1, isWubao: 0, isDisabled: 1, isElderly: 1, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 0, isPermanent: 1, politicalStatus: '群众', education: '小学', occupation: '农民', status: '正常' },
    { naturalGroup: '第三组', name: '王磊', idCard: '110101198512034567', phone: '13800138007', gender: '男', age: 39, birthDate: '1985-12-03', relationToHead: '儿子', householdId: 'H003', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 1, isStudent: 0, isWorkingAge: 1, isPermanent: 0, politicalStatus: '群众', education: '初中', occupation: '务工', status: '正常' },
    { naturalGroup: '第四组', name: '赵志强', idCard: '110101196803214567', phone: '13800138008', gender: '男', age: 56, birthDate: '1968-03-21', relationToHead: '户主', householdId: 'H004', isPartyMember: 0, isDibao: 0, isWubao: 1, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '群众', education: '初中', occupation: '农民', status: '正常' },
    { naturalGroup: '第四组', name: '孙晓梅', idCard: '110101199005154567', phone: '13800138009', gender: '女', age: 34, birthDate: '1990-05-15', relationToHead: '儿媳', householdId: 'H004', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '团员', education: '高中', occupation: '农民', status: '正常' },
    { naturalGroup: '第一组', name: '陈国华', idCard: '110101196001014567', phone: '13800138010', gender: '男', age: 64, birthDate: '1960-01-01', relationToHead: '户主', householdId: 'H005', isPartyMember: 1, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 1, isVeteran: 1, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '党员', education: '高中', occupation: '退休', status: '正常' },
    { naturalGroup: '第二组', name: '周文斌', idCard: '110101199208014567', phone: '13800138011', gender: '男', age: 32, birthDate: '1992-08-01', relationToHead: '户主', householdId: 'H006', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '群众', education: '大专', occupation: '个体户', status: '正常' },
    { naturalGroup: '第三组', name: '吴秀兰', idCard: '110101194512014567', phone: '13800138012', gender: '女', age: 79, birthDate: '1945-12-01', relationToHead: '户主', householdId: 'H007', isPartyMember: 1, isDibao: 0, isWubao: 1, isDisabled: 0, isElderly: 1, isVeteran: 0, isMonitored: 0, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 0, isPermanent: 1, politicalStatus: '党员', education: '小学', occupation: '农民', status: '正常' },
    { naturalGroup: '第四组', name: '郑伟', idCard: '110101198812014567', phone: '13800138013', gender: '男', age: 36, birthDate: '1988-12-01', relationToHead: '户主', householdId: 'H008', isPartyMember: 0, isDibao: 0, isWubao: 0, isDisabled: 0, isElderly: 0, isVeteran: 0, isMonitored: 1, isMigrantWorker: 0, isStudent: 0, isWorkingAge: 1, isPermanent: 1, politicalStatus: '群众', education: '初中', occupation: '农民', status: '正常' },
  ]

  const insertMany = db.transaction((items) => {
    for (const item of items) insertResident.run(item)
  })
  insertMany(residents)

  // Seed party members
  const insertParty = db.prepare(`INSERT INTO party_members (residentId, name, naturalGroup, age, joinPartyDate, partyAge, partyDuty, isCommitteeMember, committeeRole, phone) VALUES (?,?,?,?,?,?,?,?,?,?)`)
  const partyMembers = [
    [1, '张建国', '第一组', 44, '2005-06-01', 19, '党小组长', 1, '村委委员', '13800138001'],
    [4, '李明华', '第二组', 49, '2000-07-01', 24, '支部书记', 1, '村支书', '13800138003'],
    [6, '李强', '第二组', 23, '2022-05-01', 2, '普通党员', 0, '', ''],
    [7, '王德福', '第三组', 74, '1975-06-01', 49, '普通党员', 0, '', '13800138005'],
    [12, '陈国华', '第一组', 64, '1985-07-01', 39, '普通党员', 1, '监委委员', '13800138010'],
    [14, '吴秀兰', '第三组', 79, '1970-06-01', 54, '普通党员', 0, '', '13800138012'],
  ]
  const insertPartyMany = db.transaction((items) => {
    for (const item of items) insertParty.run(...item)
  })
  insertPartyMany(partyMembers)

  // Seed party dues
  const insertDue = db.prepare(`INSERT INTO party_dues (memberId, memberName, amount, dueDate, status, paidDate) VALUES (?,?,?,?,?,?)`)
  const dues = [
    [1, '张建国', 120, '2026-01-15', '已缴', '2026-01-10'],
    [2, '李明华', 150, '2026-01-15', '已缴', '2026-01-12'],
    [3, '李强', 60, '2026-01-15', '未缴', null],
    [4, '王德福', 80, '2026-01-15', '已缴', '2026-01-08'],
    [5, '陈国华', 100, '2026-01-15', '未缴', null],
    [6, '吴秀兰', 60, '2026-01-15', '已缴', '2026-01-05'],
  ]
  const insertDuesMany = db.transaction((items) => {
    for (const item of items) insertDue.run(...item)
  })
  insertDuesMany(dues)

  // Seed party meetings
  const insertMeeting = db.prepare(`INSERT INTO party_meetings (title, date, location, participants, content) VALUES (?,?,?,?,?)`)
  const meetings = [
    ['第一季度党员大会', '2026-03-15', '村委会会议室', 28, '学习中央一号文件，部署春耕工作'],
    ['七一主题党日活动', '2026-07-01', '村文化广场', 35, '重温入党誓词，表彰优秀党员'],
    ['组织生活会', '2026-06-20', '村委会会议室', 25, '开展批评与自我批评'],
  ]
  const insertMeetingsMany = db.transaction((items) => {
    for (const item of items) insertMeeting.run(...item)
  })
  insertMeetingsMany(meetings)

  // Seed civil services
  const insertCivil = db.prepare(`INSERT INTO civil_services (residentId, residentName, idCard, serviceType, status, startDate, endDate, amount, remark) VALUES (?,?,?,?,?,?,?,?,?)`)
  const civilServices = [
    [7, '王德福', '110101195010014567', '["低保"]', '享受中', '2020-01-01', null, 450, '低保户'],
    [8, '刘桂芳', '110101195205023456', '["低保","残疾"]', '享受中', '2020-01-01', null, 450, '低保户、二级残疾'],
    [10, '赵志强', '110101196803214567', '["五保"]', '享受中', '2019-01-01', null, 800, '五保户'],
    [14, '吴秀兰', '110101194512014567', '["五保"]', '享受中', '2018-01-01', null, 800, '五保户'],
    [12, '陈国华', '110101196001014567', '["退役军人"]', '享受中', '2020-01-01', null, 300, '退役军人补贴'],
    [1, '张建国', '110101198001011234', '["医保"]', '已参保', '2026-01-01', null, 380, '城乡居民医保'],
    [4, '李明华', '110101197506152345', '["医保"]', '已参保', '2026-01-01', null, 380, '城乡居民医保'],
    [7, '王德福', '110101195010014567', '["医保"]', '已参保', '2026-01-01', null, 380, '城乡居民医保'],
    [10, '赵志强', '110101196803214567', '["医保"]', '已参保', '2026-01-01', null, 380, '城乡居民医保'],
  ]
  const insertCivilMany = db.transaction((items) => {
    for (const item of items) insertCivil.run(...item)
  })
  insertCivilMany(civilServices)

  // Seed users
  const insertUser = db.prepare(`INSERT INTO users (username, password, realName, role, phone, status) VALUES (?,?,?,?,?,?)`)
  insertUser.run('admin', 'admin123', '系统管理员', 'admin', '13800000001', '启用')
  insertUser.run('user', 'user123', '普通用户', 'user', '13800000002', '启用')

  // Seed finance records
  const insertFinance = db.prepare(`INSERT INTO finance_records (type, category, amount, date, payerOrPayee, description, handler) VALUES (?,?,?,?,?,?,?)`)
  const finances = [
    ['收入', '财政拨款', 50000, '2026-01-10', '镇财政所', '第一季度办公经费', '李明华'],
    ['收入', '集体收入', 12000, '2026-02-15', '村集体', '鱼塘承包费', '李明华'],
    ['支出', '办公费用', 3500, '2026-01-20', '文具店', '购买办公用品', '张建国'],
    ['支出', '公益事业', 8000, '2026-03-01', '施工队', '维修村道', '李明华'],
    ['收入', '财政拨款', 50000, '2026-04-10', '镇财政所', '第二季度办公经费', '李明华'],
    ['支出', '福利支出', 6000, '2026-05-01', '村民', '端午节慰问品', '张建国'],
  ]
  const insertFinanceMany = db.transaction((items) => {
    for (const item of items) insertFinance.run(...item)
  })
  insertFinanceMany(finances)

  // Seed collective assets
  const insertAsset = db.prepare(`INSERT INTO collective_assets (name, type, value, location, status, manager) VALUES (?,?,?,?,?,?)`)
  const assets = [
    ['村委办公楼', '房屋建筑', 800000, '村中心', '正常', '李明华'],
    ['鱼塘', '自然资源', 150000, '村东', '出租', '张建国'],
    ['拖拉机', '机械设备', 50000, '村委会', '正常', '王德福'],
    ['文化广场', '公共设施', 200000, '村中心', '正常', '李明华'],
  ]
  const insertAssetMany = db.transaction((items) => {
    for (const item of items) insertAsset.run(...item)
  })
  insertAssetMany(assets)

  // Seed farmlands
  const insertFarmland = db.prepare(`INSERT INTO farmlands (plotNumber, location, area, owner, useType, status) VALUES (?,?,?,?,?,?)`)
  const farmlands = [
    ['GD-001', '村东片区', 2.5, '张建国', '耕地', '正常'],
    ['GD-002', '村东片区', 1.8, '李明华', '耕地', '正常'],
    ['GD-003', '村南片区', 3.0, '王德福', '耕地', '正常'],
    ['GD-004', '村西片区', 2.0, '赵志强', '耕地', '正常'],
  ]
  const insertFarmlandMany = db.transaction((items) => {
    for (const item of items) insertFarmland.run(...item)
  })
  insertFarmlandMany(farmlands)

  // Seed building apps
  const insertBuilding = db.prepare(`INSERT INTO building_apps (applicant, idCard, location, area, reason, status, applyDate) VALUES (?,?,?,?,?,?,?)`)
  const buildings = [
    ['张建国', '110101198001011234', '村东老宅', 120, '原房屋老旧需重建', '已批准', '2026-01-15'],
    ['周文斌', '110101199208014567', '村南空地', 100, '分家新建住房', '待审批', '2026-06-01'],
  ]
  const insertBuildingMany = db.transaction((items) => {
    for (const item of items) insertBuilding.run(...item)
  })
  insertBuildingMany(buildings)

  // Seed mediations
  const insertMediation = db.prepare(`INSERT INTO mediations (caseNo, parties, mediator, type, description, status, createdAt) VALUES (?,?,?,?,?,?,?)`)
  const mediations = [
    ['M-2026-001', '张三 vs 李四', '李明华', '邻里纠纷', '宅基地边界争议', '已化解', '2026-01-10'],
    ['M-2026-002', '王五 vs 赵六', '张建国', '家庭纠纷', '赡养老人问题', '调解中', '2026-06-15'],
  ]
  const insertMediationMany = db.transaction((items) => {
    for (const item of items) insertMediation.run(...item)
  })
  insertMediationMany(mediations)

  // Seed petitions
  const insertPetition = db.prepare(`INSERT INTO petitions (petitioner, idCard, content, status, createdAt) VALUES (?,?,?,?,?)`)
  const petitions = [
    ['刘桂芳', '110101195205023456', '申请提高低保补助标准', '已办结', '2026-02-01'],
    ['赵志强', '110101196803214567', '反映村道排水不畅问题', '处理中', '2026-06-10'],
  ]
  const insertPetitionMany = db.transaction((items) => {
    for (const item of items) insertPetition.run(...item)
  })
  insertPetitionMany(petitions)

  // Seed key persons
  const insertKeyPerson = db.prepare(`INSERT INTO key_persons (name, idCard, type, risk, description, controller) VALUES (?,?,?,?,?,?)`)
  const keyPersons = [
    ['郑伟', '110101198812014567', '刑满释放', '中', '2025年刑满释放，需定期走访', '李明华'],
  ]
  const insertKeyPersonMany = db.transaction((items) => {
    for (const item of items) insertKeyPerson.run(...item)
  })
  insertKeyPersonMany(keyPersons)

  // Seed grids
  const insertGrid = db.prepare(`INSERT INTO grids (gridName, gridLeader, memberCount, householdCount, area) VALUES (?,?,?,?,?)`)
  const grids = [
    ['第一网格', '张建国', 86, 28, '村东片区'],
    ['第二网格', '李明华', 72, 24, '村南片区'],
    ['第三网格', '王德福', 95, 32, '村西片区'],
    ['第四网格', '赵志强', 68, 22, '村北片区'],
  ]
  const insertGridMany = db.transaction((items) => {
    for (const item of items) insertGrid.run(...item)
  })
  insertGridMany(grids)

  // Seed safety checks
  const insertSafety = db.prepare(`INSERT INTO safety_checks (checkType, location, description, status, severity, createdAt) VALUES (?,?,?,?,?,?)`)
  const safetyChecks = [
    ['食品安全', '村小卖部', '检查食品保质期', '已完成', '一般', '2026-06-01'],
    ['安全生产', '建筑工地', '检查施工安全措施', '处理中', '严重', '2026-06-15'],
    ['防汛', '河道堤坝', '汛期巡查', '待处理', '严重', '2026-07-01'],
  ]
  const insertSafetyMany = db.transaction((items) => {
    for (const item of items) insertSafety.run(...item)
  })
  insertSafetyMany(safetyChecks)

  // Seed appeals
  const insertAppeal = db.prepare(`INSERT INTO appeals (residentName, phone, content, type, status, createdAt) VALUES (?,?,?,?,?,?)`)
  const appeals = [
    ['张建国', '13800138001', '建议增加村内路灯', '公共设施', '已办结', '2026-05-01'],
    ['李明华', '13800138003', '申请修建排水沟', '基础设施', '处理中', '2026-06-10'],
    ['王德福', '13800138005', '反映邻居噪音扰民', '邻里纠纷', '待处理', '2026-07-01'],
  ]
  const insertAppealMany = db.transaction((items) => {
    for (const item of items) insertAppeal.run(...item)
  })
  insertAppealMany(appeals)

  // Seed todos
  const insertTodo = db.prepare(`INSERT INTO todos (title, priority, deadline, status, assignee) VALUES (?,?,?,?,?)`)
  const todos = [
    ['完成低保年度审核', '高', '2026-07-15', '待处理', '张建国'],
    ['组织防汛演练', '高', '2026-07-20', '处理中', '李明华'],
    ['更新村民信息台账', '中', '2026-07-25', '待处理', '张建国'],
    ['检查村内食品安全', '中', '2026-07-18', '待处理', '王德福'],
    ['收缴第二季度党费', '高', '2026-07-10', '处理中', '李明华'],
  ]
  const insertTodoMany = db.transaction((items) => {
    for (const item of items) insertTodo.run(...item)
  })
  insertTodoMany(todos)

  // Seed disputes
  const insertDispute = db.prepare(`INSERT INTO disputes (title, parties, type, description, status, createdAt) VALUES (?,?,?,?,?,?)`)
  const disputes = [
    ['宅基地边界纠纷', '张三 vs 李四', '邻里纠纷', '宅基地边界争议', '已完成', '2026-01-10'],
    ['赡养老人纠纷', '王五 vs 赵六', '家庭纠纷', '赡养老人问题', '未完成', '2026-06-15'],
  ]
  const insertDisputeMany = db.transaction((items) => {
    for (const item of items) insertDispute.run(...item)
  })
  insertDisputeMany(disputes)
}

module.exports = { getDatabase }
