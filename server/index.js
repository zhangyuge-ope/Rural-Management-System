const express = require('express')
const cors = require('cors')
const path = require('path')
const { getDatabase } = require('./database')
const multer = require('multer')
const XLSX = require('xlsx')

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve static files from the dist directory (production build)
const distPath = path.join(__dirname, '..', 'dist')
app.use(express.static(distPath))

// File upload config
const upload = multer({ dest: path.join(__dirname, 'uploads') })

// ==================== AUTH ====================
app.post('/api/login', (req, res) => {
  const { username, password } = req.body
  const db = getDatabase()
  const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password)
  if (user) {
    db.prepare("UPDATE users SET lastLogin = datetime('now','localtime') WHERE id = ?").run(user.id)
    res.json({ success: true, data: { id: user.id, username: user.username, realName: user.realName, role: user.role } })
  } else {
    res.json({ success: false, message: '用户名或密码错误' })
  }
})

// ==================== DASHBOARD STATS ====================
app.get('/api/dashboard/stats', (req, res) => {
  const db = getDatabase()
  const total = db.prepare('SELECT COUNT(*) as c FROM residents').get().c
  const households = db.prepare('SELECT COUNT(DISTINCT householdId) as c FROM residents').get().c
  const male = db.prepare("SELECT COUNT(*) as c FROM residents WHERE gender='男'").get().c
  const female = db.prepare("SELECT COUNT(*) as c FROM residents WHERE gender='女'").get().c
  const elderly = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isElderly=1').get().c
  const permanent = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isPermanent=1').get().c
  const migrant = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isMigrantWorker=1').get().c
  const student = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isStudent=1').get().c
  const workingAge = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isWorkingAge=1').get().c
  const partyMembers = db.prepare('SELECT COUNT(*) as c FROM party_members').get().c
  res.json({
    success: true, data: {
      total, households, male, female, elderly, permanent, migrant, student, workingAge, partyMembers
    }
  })
})

// ==================== RESIDENTS ====================
app.get('/api/residents', (req, res) => {
  const db = getDatabase()
  const { page = 1, pageSize = 20, search, filter, naturalGroup } = req.query
  let sql = 'SELECT * FROM residents WHERE 1=1'
  const params = []
  if (search) {
    const keywords = search.trim().split(/\s+/).filter(k => k.length > 0)
    if (keywords.length > 0) {
      const conditions = keywords.map(() => '(name LIKE ? OR idCard LIKE ? OR phone LIKE ?)')
      sql += ' AND (' + conditions.join(' AND ') + ')'
      keywords.forEach(k => {
        const s = `%${k}%`
        params.push(s, s, s)
      })
    }
  }
  if (naturalGroup) {
    sql += ' AND naturalGroup = ?'
    params.push(naturalGroup)
  }
  if (filter === 'party') { sql += ' AND isPartyMember=1' }
  else if (filter === 'dibao') { sql += ' AND isDibao=1' }
  else if (filter === 'wubao') { sql += ' AND isWubao=1' }
  else if (filter === 'disabled') { sql += ' AND isDisabled=1' }
  else if (filter === 'elderly') { sql += ' AND isElderly=1' }
  else if (filter === 'veteran') { sql += ' AND isVeteran=1' }
  else if (filter === 'monitored') { sql += ' AND isMonitored=1' }

  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as c')
  const total = db.prepare(countSql).get(...params).c
  const offset = (parseInt(page) - 1) * parseInt(pageSize)
  sql += ' ORDER BY id DESC LIMIT ? OFFSET ?'
  params.push(parseInt(pageSize), offset)
  const rows = db.prepare(sql).all(...params)
  res.json({ success: true, data: { list: rows, total, page: parseInt(page), pageSize: parseInt(pageSize) } })
})

app.post('/api/residents', (req, res) => {
  const db = getDatabase()
  const data = req.body
  const stmt = db.prepare(`INSERT INTO residents (naturalGroup, name, idCard, phone, gender, age, birthDate, relationToHead, householdId, isPartyMember, isDibao, isWubao, isDisabled, isElderly, isVeteran, isMonitored, isMigrantWorker, isStudent, isWorkingAge, isPermanent, politicalStatus, education, occupation, status) VALUES (@naturalGroup, @name, @idCard, @phone, @gender, @age, @birthDate, @relationToHead, @householdId, @isPartyMember, @isDibao, @isWubao, @isDisabled, @isElderly, @isVeteran, @isMonitored, @isMigrantWorker, @isStudent, @isWorkingAge, @isPermanent, @politicalStatus, @education, @occupation, @status)`)
  stmt.run(data)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/residents/:id', (req, res) => {
  const db = getDatabase()
  const data = { ...req.body, id: req.params.id }
  const stmt = db.prepare(`UPDATE residents SET naturalGroup=@naturalGroup, name=@name, idCard=@idCard, phone=@phone, gender=@gender, age=@age, birthDate=@birthDate, relationToHead=@relationToHead, householdId=@householdId, isPartyMember=@isPartyMember, isDibao=@isDibao, isWubao=@isWubao, isDisabled=@isDisabled, isElderly=@isElderly, isVeteran=@isVeteran, isMonitored=@isMonitored, isMigrantWorker=@isMigrantWorker, isStudent=@isStudent, isWorkingAge=@isWorkingAge, isPermanent=@isPermanent, politicalStatus=@politicalStatus, education=@education, occupation=@occupation, status=@status, updatedAt=datetime('now','localtime') WHERE id=@id`)
  stmt.run(data)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/residents/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM residents WHERE id = ?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/residents/stats', (req, res) => {
  const db = getDatabase()
  const total = db.prepare('SELECT COUNT(*) as c FROM residents').get().c
  const households = db.prepare('SELECT COUNT(DISTINCT householdId) as c FROM residents').get().c
  const male = db.prepare("SELECT COUNT(*) as c FROM residents WHERE gender='男'").get().c
  const female = db.prepare("SELECT COUNT(*) as c FROM residents WHERE gender='女'").get().c
  const ageGroups = db.prepare(`
    SELECT 
      SUM(CASE WHEN age<18 THEN 1 ELSE 0 END) as child,
      SUM(CASE WHEN age>=18 AND age<45 THEN 1 ELSE 0 END) as youth,
      SUM(CASE WHEN age>=45 AND age<60 THEN 1 ELSE 0 END) as middle,
      SUM(CASE WHEN age>=60 THEN 1 ELSE 0 END) as elderly
    FROM residents
  `).get()
  const political = db.prepare(`
    SELECT politicalStatus, COUNT(*) as count FROM residents GROUP BY politicalStatus
  `).all()
  res.json({ success: true, data: { total, households, male, female, ageGroups, political } })
})

// ==================== PARTY ====================
app.get('/api/party/members', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM party_members').all()
  res.json({ success: true, data: rows })
})

app.get('/api/party/dues', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM party_dues').all()
  res.json({ success: true, data: rows })
})

app.post('/api/party/dues', (req, res) => {
  const db = getDatabase()
  const { memberId, memberName, amount, dueDate, status, paidDate } = req.body
  db.prepare('INSERT INTO party_dues (memberId, memberName, amount, dueDate, status, paidDate) VALUES (?,?,?,?,?,?)').run(memberId, memberName, amount, dueDate, status, paidDate || null)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/party/dues/:id', (req, res) => {
  const db = getDatabase()
  const { status, paidDate } = req.body
  db.prepare('UPDATE party_dues SET status=?, paidDate=? WHERE id=?').run(status, paidDate || null, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.get('/api/party/meetings', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM party_meetings ORDER BY date DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/party/meetings', (req, res) => {
  const db = getDatabase()
  const { title, date, location, participants, content } = req.body
  db.prepare('INSERT INTO party_meetings (title, date, location, participants, content) VALUES (?,?,?,?,?)').run(title, date, location, participants, content)
  res.json({ success: true, message: '新增成功' })
})

app.get('/api/party/overview', (req, res) => {
  const db = getDatabase()
  const total = db.prepare('SELECT COUNT(*) as c FROM party_members').get().c
  const ageDist = db.prepare(`
    SELECT 
      SUM(CASE WHEN age<30 THEN 1 ELSE 0 END) as under30,
      SUM(CASE WHEN age>=30 AND age<40 THEN 1 ELSE 0 END) as age30_40,
      SUM(CASE WHEN age>=40 AND age<50 THEN 1 ELSE 0 END) as age40_50,
      SUM(CASE WHEN age>=50 AND age<60 THEN 1 ELSE 0 END) as age50_60,
      SUM(CASE WHEN age>=60 THEN 1 ELSE 0 END) as over60
    FROM party_members
  `).get()
  const groupDist = db.prepare('SELECT naturalGroup, COUNT(*) as count FROM party_members GROUP BY naturalGroup').all()
  const committee = db.prepare('SELECT * FROM party_members WHERE isCommitteeMember=1').all()
  res.json({ success: true, data: { total, ageDist, groupDist, committee } })
})

// ==================== CIVIL SERVICES ====================
app.get('/api/civil', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM civil_services ORDER BY id DESC').all()
  res.json({ success: true, data: rows })
})

app.get('/api/civil/:type', (req, res) => {
  const db = getDatabase()
  const type = req.params.type
  const rows = db.prepare('SELECT * FROM civil_services WHERE serviceType LIKE ?').all(`%"${type}"%`)
  res.json({ success: true, data: rows })
})

app.post('/api/civil', (req, res) => {
  const db = getDatabase()
  const { residentId, residentName, idCard, serviceType, status, startDate, endDate, amount, remark } = req.body
  db.prepare('INSERT INTO civil_services (residentId, residentName, idCard, serviceType, status, startDate, endDate, amount, remark) VALUES (?,?,?,?,?,?,?,?,?)').run(residentId || null, residentName, idCard, serviceType, status, startDate, endDate || null, amount || 0, remark || '')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/civil/:id', (req, res) => {
  const db = getDatabase()
  const { residentName, idCard, serviceType, status, startDate, endDate, amount, remark } = req.body
  db.prepare('UPDATE civil_services SET residentName=?, idCard=?, serviceType=?, status=?, startDate=?, endDate=?, amount=?, remark=? WHERE id=?').run(residentName, idCard, serviceType, status, startDate, endDate || null, amount || 0, remark || '', req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/civil/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM civil_services WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

// ==================== VILLAGE AFFAIRS ====================
app.get('/api/todos', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM todos ORDER BY deadline ASC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/todos', (req, res) => {
  const db = getDatabase()
  const { title, priority, deadline, status, assignee } = req.body
  db.prepare('INSERT INTO todos (title, priority, deadline, status, assignee) VALUES (?,?,?,?,?)').run(title, priority, deadline, status, assignee)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/todos/:id', (req, res) => {
  const db = getDatabase()
  const { status } = req.body
  db.prepare('UPDATE todos SET status=? WHERE id=?').run(status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/todos/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM todos WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/disputes', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM disputes ORDER BY createdAt DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/disputes', (req, res) => {
  const db = getDatabase()
  const { title, parties, type, description, status } = req.body
  db.prepare('INSERT INTO disputes (title, parties, type, description, status) VALUES (?,?,?,?,?)').run(title, parties, type, description, status || '待处理')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/disputes/:id', (req, res) => {
  const db = getDatabase()
  const { status } = req.body
  db.prepare("UPDATE disputes SET status=?, resolvedAt=CASE WHEN ?='已完成' THEN datetime('now','localtime') ELSE NULL END WHERE id=?").run(status, status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

// ==================== CONSTRUCTION ====================
app.get('/api/farmlands', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM farmlands').all()
  res.json({ success: true, data: rows })
})

app.post('/api/farmlands', (req, res) => {
  const db = getDatabase()
  const { plotNumber, location, area, owner, useType, status } = req.body
  db.prepare('INSERT INTO farmlands (plotNumber, location, area, owner, useType, status) VALUES (?,?,?,?,?,?)').run(plotNumber, location, area, owner, useType, status)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/farmlands/:id', (req, res) => {
  const db = getDatabase()
  const { plotNumber, location, area, owner, useType, status } = req.body
  db.prepare('UPDATE farmlands SET plotNumber=?, location=?, area=?, owner=?, useType=?, status=? WHERE id=?').run(plotNumber, location, area, owner, useType, status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/farmlands/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM farmlands WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/building-apps', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM building_apps ORDER BY applyDate DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/building-apps', (req, res) => {
  const db = getDatabase()
  const { applicant, idCard, location, area, reason, status } = req.body
  db.prepare('INSERT INTO building_apps (applicant, idCard, location, area, reason, status) VALUES (?,?,?,?,?,?)').run(applicant, idCard, location, area, reason, status || '待审批')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/building-apps/:id', (req, res) => {
  const db = getDatabase()
  const { applicant, idCard, location, area, reason, status } = req.body
  db.prepare('UPDATE building_apps SET applicant=?, idCard=?, location=?, area=?, reason=?, status=? WHERE id=?').run(applicant, idCard, location, area, reason, status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/building-apps/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM building_apps WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

// ==================== COMPREHENSIVE SECURITY ====================
app.get('/api/mediations', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM mediations ORDER BY createdAt DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/mediations', (req, res) => {
  const db = getDatabase()
  const { caseNo, parties, mediator, type, description, status } = req.body
  db.prepare('INSERT INTO mediations (caseNo, parties, mediator, type, description, status) VALUES (?,?,?,?,?,?)').run(caseNo, parties, mediator, type, description, status || '待调解')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/mediations/:id', (req, res) => {
  const db = getDatabase()
  const { caseNo, parties, mediator, type, description, status } = req.body
  db.prepare("UPDATE mediations SET caseNo=?, parties=?, mediator=?, type=?, description=?, status=?, resolvedAt=CASE WHEN ?='已化解' THEN datetime('now','localtime') ELSE NULL END WHERE id=?").run(caseNo, parties, mediator, type, description, status, status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/mediations/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM mediations WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/petitions', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM petitions ORDER BY createdAt DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/petitions', (req, res) => {
  const db = getDatabase()
  const { petitioner, idCard, content, status } = req.body
  db.prepare('INSERT INTO petitions (petitioner, idCard, content, status) VALUES (?,?,?,?)').run(petitioner, idCard, content, status || '待处理')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/petitions/:id', (req, res) => {
  const db = getDatabase()
  const { petitioner, idCard, content, status, result } = req.body
  db.prepare("UPDATE petitions SET petitioner=?, idCard=?, content=?, status=?, result=?, resolvedAt=CASE WHEN ?='已办结' THEN datetime('now','localtime') ELSE NULL END WHERE id=?").run(petitioner, idCard, content, status, result || '', status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/petitions/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM petitions WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/key-persons', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM key_persons').all()
  res.json({ success: true, data: rows })
})

app.post('/api/key-persons', (req, res) => {
  const db = getDatabase()
  const { name, idCard, type, risk, description, controller } = req.body
  db.prepare('INSERT INTO key_persons (name, idCard, type, risk, description, controller) VALUES (?,?,?,?,?,?)').run(name, idCard, type, risk, description, controller)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/key-persons/:id', (req, res) => {
  const db = getDatabase()
  const { name, idCard, type, risk, description, controller } = req.body
  db.prepare('UPDATE key_persons SET name=?, idCard=?, type=?, risk=?, description=?, controller=? WHERE id=?').run(name, idCard, type, risk, description, controller, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/key-persons/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM key_persons WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/grids', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM grids').all()
  res.json({ success: true, data: rows })
})

app.post('/api/grids', (req, res) => {
  const db = getDatabase()
  const { gridName, gridLeader, memberCount, householdCount, area } = req.body
  db.prepare('INSERT INTO grids (gridName, gridLeader, memberCount, householdCount, area) VALUES (?,?,?,?,?)').run(gridName, gridLeader, memberCount, householdCount, area)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/grids/:id', (req, res) => {
  const db = getDatabase()
  const { gridName, gridLeader, memberCount, householdCount, area } = req.body
  db.prepare('UPDATE grids SET gridName=?, gridLeader=?, memberCount=?, householdCount=?, area=? WHERE id=?').run(gridName, gridLeader, memberCount, householdCount, area, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/grids/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM grids WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

// ==================== SAFETY ====================
app.get('/api/safety-checks', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM safety_checks ORDER BY createdAt DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/safety-checks', (req, res) => {
  const db = getDatabase()
  const { checkType, location, description, status, severity } = req.body
  db.prepare('INSERT INTO safety_checks (checkType, location, description, status, severity) VALUES (?,?,?,?,?)').run(checkType, location, description, status || '待处理', severity || '一般')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/safety-checks/:id', (req, res) => {
  const db = getDatabase()
  const { checkType, location, description, status, severity } = req.body
  db.prepare("UPDATE safety_checks SET checkType=?, location=?, description=?, status=?, severity=?, resolvedAt=CASE WHEN ?='已整改' THEN datetime('now','localtime') ELSE NULL END WHERE id=?").run(checkType, location, description, status, severity, status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/safety-checks/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM safety_checks WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

// ==================== APPEALS ====================
app.get('/api/appeals', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM appeals ORDER BY createdAt DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/appeals', (req, res) => {
  const db = getDatabase()
  const { residentName, phone, content, type, status } = req.body
  db.prepare('INSERT INTO appeals (residentName, phone, content, type, status) VALUES (?,?,?,?,?)').run(residentName, phone, content, type, status || '待处理')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/appeals/:id', (req, res) => {
  const db = getDatabase()
  const { status, result } = req.body
  db.prepare("UPDATE appeals SET status=?, result=?, resolvedAt=CASE WHEN ?='已办结' THEN datetime('now','localtime') ELSE NULL END WHERE id=?").run(status, result || '', status, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

// ==================== FINANCE ====================
app.get('/api/finance/records', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM finance_records ORDER BY date DESC').all()
  res.json({ success: true, data: rows })
})

app.post('/api/finance/records', (req, res) => {
  const db = getDatabase()
  const { type, category, amount, date, payerOrPayee, description, handler } = req.body
  db.prepare('INSERT INTO finance_records (type, category, amount, date, payerOrPayee, description, handler) VALUES (?,?,?,?,?,?,?)').run(type, category, amount, date, payerOrPayee, description, handler)
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/finance/records/:id', (req, res) => {
  const db = getDatabase()
  const { type, category, amount, date, payerOrPayee, description, handler } = req.body
  db.prepare('UPDATE finance_records SET type=?, category=?, amount=?, date=?, payerOrPayee=?, description=?, handler=? WHERE id=?').run(type, category, amount, date, payerOrPayee, description, handler, req.params.id)
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/finance/records/:id', (req, res) => {
  const db = getDatabase()
  db.prepare('DELETE FROM finance_records WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/finance/assets', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM collective_assets').all()
  res.json({ success: true, data: rows })
})

app.post('/api/finance/assets', (req, res) => {
  const db = getDatabase()
  const { name, type, value, location, status, manager } = req.body
  db.prepare('INSERT INTO collective_assets (name, type, value, location, status, manager) VALUES (?,?,?,?,?,?)').run(name, type, value, location, status, manager)
  res.json({ success: true, message: '新增成功' })
})

app.get('/api/finance/summary', (req, res) => {
  const db = getDatabase()
  const income = db.prepare("SELECT COALESCE(SUM(amount),0) as total FROM finance_records WHERE type='收入'").get().total
  const expense = db.prepare("SELECT COALESCE(SUM(amount),0) as total FROM finance_records WHERE type='支出'").get().total
  const assetTotal = db.prepare('SELECT COALESCE(SUM(value),0) as total FROM collective_assets').get().total
  res.json({ success: true, data: { income, expense, balance: income - expense, assetTotal } })
})

// ==================== USERS & SYSTEM ====================
app.get('/api/users', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT id, username, realName, role, phone, status, lastLogin FROM users').all()
  res.json({ success: true, data: rows })
})

app.post('/api/users', (req, res) => {
  const db = getDatabase()
  const { username, password, realName, role, phone, status } = req.body
  db.prepare('INSERT INTO users (username, password, realName, role, phone, status) VALUES (?,?,?,?,?,?)').run(username, password, realName, role, phone, status || '启用')
  res.json({ success: true, message: '新增成功' })
})

app.put('/api/users/:id', (req, res) => {
  const db = getDatabase()
  const { realName, role, phone, status, password } = req.body
  if (password) {
    db.prepare('UPDATE users SET realName=?, role=?, phone=?, status=?, password=? WHERE id=?').run(realName, role, phone, status, password, req.params.id)
  } else {
    db.prepare('UPDATE users SET realName=?, role=?, phone=?, status=? WHERE id=?').run(realName, role, phone, status, req.params.id)
  }
  res.json({ success: true, message: '更新成功' })
})

app.delete('/api/users/:id', (req, res) => {
  if (parseInt(req.params.id) === 1) {
    return res.json({ success: false, message: '管理员账户不可删除' })
  }
  const db = getDatabase()
  db.prepare('DELETE FROM users WHERE id=?').run(req.params.id)
  res.json({ success: true, message: '删除成功' })
})

app.get('/api/logs', (req, res) => {
  const db = getDatabase()
  const rows = db.prepare('SELECT * FROM operation_logs ORDER BY createdAt DESC LIMIT 100').all()
  res.json({ success: true, data: rows })
})

app.post('/api/logs', (req, res) => {
  const db = getDatabase()
  const { userId, username, action, module, detail, ip } = req.body
  db.prepare('INSERT INTO operation_logs (userId, username, action, module, detail, ip) VALUES (?,?,?,?,?,?)').run(userId, username, action, module, detail, ip || '')
  res.json({ success: true })
})

// ==================== EXCEL IMPORT ====================
// 辅助函数：检测标签列（支持多标签识别）
function detectTagsFromRow(item) {
  const tags = []
  // 标签列映射：列名 -> 标签名
  const tagColumns = {
    '低保': '低保',
    '五保': '五保',
    '残疾': '残疾',
    '退伍军人': '退役军人',
    '退役军人': '退役军人',
    '监测户': '监测户',
    '务工人员': '务工人员',
    '学生': '学生',
  }
  for (const [colName, tagName] of Object.entries(tagColumns)) {
    const val = item[colName]
    if (val === '是' || val === '1' || val === 1 || val === true || val === 'yes' || val === 'Yes') {
      tags.push(tagName)
    }
  }
  return tags
}

app.post('/api/import/excel', upload.single('file'), (req, res) => {
  try {
    const workbook = XLSX.readFile(req.file.path)
    const sheetName = workbook.SheetNames[0]
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName])
    // 为每条数据检测标签
    const enrichedData = data.map(item => ({
      ...item,
      _tags: detectTagsFromRow(item)
    }))
    res.json({ success: true, data: enrichedData, total: enrichedData.length, message: `解析到${enrichedData.length}条数据` })
  } catch (err) {
    res.json({ success: false, message: '文件解析失败: ' + err.message })
  }
})

app.post('/api/import/confirm', (req, res) => {
  const db = getDatabase()
  const { data, target } = req.body
  let inserted = 0
  const insertStmt = db.prepare(`INSERT INTO residents (naturalGroup, name, idCard, phone, gender, age, birthDate, relationToHead, householdId, isPartyMember, isDibao, isWubao, isDisabled, isElderly, isVeteran, isMonitored, isMigrantWorker, isStudent, isWorkingAge, isPermanent, politicalStatus, education, occupation, status) VALUES (@naturalGroup, @name, @idCard, @phone, @gender, @age, @birthDate, @relationToHead, @householdId, @isPartyMember, @isDibao, @isWubao, @isDisabled, @isElderly, @isVeteran, @isMonitored, @isMigrantWorker, @isStudent, @isWorkingAge, @isPermanent, @politicalStatus, @education, @occupation, @status)`)

  const importMany = db.transaction((items) => {
    for (const item of items) {
      // 检测标签（支持多标签识别）
      const tags = detectTagsFromRow(item)
      const age = parseInt(item['年龄'] || item['age'] || 0)
      const row = {
        naturalGroup: item['自然组'] || item['naturalGroup'] || item['组别'] || '',
        name: item['姓名'] || item['name'] || '',
        idCard: item['身份证号'] || item['idCard'] || item['身份证'] || '',
        phone: item['手机号'] || item['phone'] || item['联系电话'] || '',
        gender: item['性别'] || item['gender'] || '男',
        age: age,
        birthDate: item['出生日期'] || item['birthDate'] || '',
        relationToHead: item['与户主关系'] || item['relationToHead'] || '',
        householdId: item['户号'] || item['householdId'] || '',
        isPartyMember: tags.includes('党员') || (item['政治面貌'] || item['politicalStatus'] || '') === '党员' ? 1 : 0,
        isDibao: tags.includes('低保') ? 1 : 0,
        isWubao: tags.includes('五保') ? 1 : 0,
        isDisabled: tags.includes('残疾') ? 1 : 0,
        isElderly: age >= 60 ? 1 : 0,
        isVeteran: tags.includes('退役军人') ? 1 : 0,
        isMonitored: tags.includes('监测户') ? 1 : 0,
        isMigrantWorker: tags.includes('务工人员') ? 1 : 0,
        isStudent: tags.includes('学生') || age < 18 ? 1 : 0,
        isWorkingAge: age >= 18 && age < 60 ? 1 : 0,
        isPermanent: 1,
        politicalStatus: tags.includes('党员') ? '党员' : (item['政治面貌'] || item['politicalStatus'] || '群众'),
        education: item['学历'] || item['education'] || '',
        occupation: item['职业'] || item['occupation'] || '',
        status: '正常'
      }
      if (row.name) {
        insertStmt.run(row)
        inserted++
      }
    }
  })
  importMany(data)
  res.json({ success: true, message: `成功导入 ${inserted} 条数据` })
})

// ==================== SYSTEM OVERVIEW ====================
app.get('/api/system/overview', (req, res) => {
  const db = getDatabase()
  const totalHouseholds = db.prepare('SELECT COUNT(DISTINCT householdId) as c FROM residents').get().c
  const totalPopulation = db.prepare('SELECT COUNT(*) as c FROM residents').get().c
  const maleCount = db.prepare("SELECT COUNT(*) as c FROM residents WHERE gender='男'").get().c
  const femaleCount = db.prepare("SELECT COUNT(*) as c FROM residents WHERE gender='女'").get().c
  const elderlyCount = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isElderly=1').get().c
  const permanentCount = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isPermanent=1').get().c
  const migrantWorkerCount = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isMigrantWorker=1').get().c
  const studentCount = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isStudent=1').get().c
  const workingAgeCount = db.prepare('SELECT COUNT(*) as c FROM residents WHERE isWorkingAge=1').get().c
  const partyMembers = db.prepare('SELECT COUNT(*) as c FROM party_members').get().c
  const dibaoCount = db.prepare("SELECT COUNT(*) as c FROM civil_services WHERE serviceType LIKE '%\"低保\"%' AND status='享受中'").get().c
  const wubaoCount = db.prepare("SELECT COUNT(*) as c FROM civil_services WHERE serviceType LIKE '%\"五保\"%' AND status='享受中'").get().c
  const disabledCount = db.prepare("SELECT COUNT(*) as c FROM civil_services WHERE serviceType LIKE '%\"残疾\"%' AND status='享受中'").get().c
  const veteranCount = db.prepare("SELECT COUNT(*) as c FROM civil_services WHERE serviceType LIKE '%\"退役军人\"%' AND status='享受中'").get().c
  const totalIncome = db.prepare("SELECT COALESCE(SUM(amount),0) as total FROM finance_records WHERE type='收入'").get().total
  const totalExpense = db.prepare("SELECT COALESCE(SUM(amount),0) as total FROM finance_records WHERE type='支出'").get().total
  const totalAssets = db.prepare('SELECT COALESCE(SUM(value),0) as total FROM collective_assets').get().total
  res.json({
    success: true, data: {
      totalHouseholds, totalPopulation, maleCount, femaleCount,
      elderlyCount, permanentCount, migrantWorkerCount, studentCount, workingAgeCount,
      partyMembers, dibaoCount, wubaoCount, disabledCount, veteranCount,
      totalIncome, totalExpense, totalAssets
    }
  })
})

// ==================== SPA FALLBACK ====================
// Use middleware to handle SPA fallback for non-API routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next()
  }
  res.sendFile(path.join(distPath, 'index.html'))
})

// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})
