<template>
  <div class="page-container">
    <div class="page-header"><h2>数据导入</h2></div>

    <el-alert title="此功能仅管理员可用，用于批量导入居民数据" type="info" :closable="false" show-icon style="margin-bottom: 16px" />

    <el-card shadow="never">
      <template #header>
        <span>上传文件</span>
      </template>
      <el-upload
        drag
        accept=".xlsx,.xls,.csv"
        :auto-upload="false"
        :on-change="handleFileChange"
        :limit="1"
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">
            支持 .xlsx、.xls、.csv 格式<br/>
            <strong>多标签识别：</strong>系统会自动识别以下标签列（列值为"是"或"1"时自动打标）：
            低保、五保、残疾、退役军人、党员、监测户、务工人员、学生
          </div>
        </template>
      </el-upload>
    </el-card>

    <!-- 预览数据 -->
    <el-card v-if="previewData.length > 0" shadow="never" style="margin-top: 16px">
      <template #header>
        <span>数据预览（共 {{ previewData.length }} 条）</span>
        <div style="float: right">
          <el-button type="primary" size="small" @click="confirmImport" :loading="importing">
            确认导入
          </el-button>
          <el-button size="small" @click="previewData = []; previewColumns = []">取消</el-button>
        </div>
      </template>
      <el-table :data="previewData" stripe border max-height="400" style="width: 100%">
        <el-table-column type="index" label="序号" width="60" fixed />
        <el-table-column prop="naturalGroup" label="自然组" width="100" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="idCard" label="身份证号" width="180" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="gender" label="性别" width="60" />
        <el-table-column prop="age" label="年龄" width="60" />
        <el-table-column prop="relationToHead" label="与户主关系" width="100" />
        <el-table-column prop="householdId" label="户号" width="100" />
        <el-table-column label="识别标签" min-width="200">
          <template #default="scope">
            <el-tag v-for="tag in scope.row._tags" :key="tag" :type="tagType(tag)" style="margin-right: 4px; margin-bottom: 2px" size="small">
              {{ tag }}
            </el-tag>
            <span v-if="!scope.row._tags || scope.row._tags.length === 0" class="text-muted">无</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 导入结果 -->
    <el-alert
      v-if="importResult"
      :title="importResult"
      :type="importSuccess ? 'success' : 'error'"
      show-icon
      style="margin-top: 16px"
      :closable="true"
      @close="importResult = ''"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UploadFilled } from '@element-plus/icons-vue'
import { useAppStore } from '@/stores/app'
import type { UploadFile } from 'element-plus'
import * as XLSX from 'xlsx'

const appStore = useAppStore()
const previewData = ref<any[]>([])
const previewColumns = ref<string[]>([])
const importing = ref(false)
const importResult = ref('')
const importSuccess = ref(false)

// 标签映射配置：识别哪些列作为标签
const TAG_COLUMNS: Record<string, string> = {
  '低保': '低保',
  '五保': '五保',
  '残疾': '残疾',
  '退伍军人': '退役军人',
  '退役军人': '退役军人',
  '党员': '党员',
  '监测户': '监测户',
  '务工人员': '务工人员',
  '学生': '学生',
}

function tagType(tag: string): string {
  const map: Record<string, string> = {
    '低保': 'danger',
    '五保': 'warning',
    '残疾': 'info',
    '退役军人': 'success',
    '党员': 'danger',
    '监测户': 'warning',
    '务工人员': '',
    '学生': 'info',
  }
  return map[tag] || ''
}

function detectTags(row: any): string[] {
  const tags: string[] = []
  for (const [colName, tagName] of Object.entries(TAG_COLUMNS)) {
    // 检查列名是否存在，且值为"是"或"1"或true
    const val = row[colName]
    if (val === '是' || val === '1' || val === 1 || val === true || val === 'yes' || val === 'Yes') {
      tags.push(tagName)
    }
  }
  // 根据年龄自动识别
  const age = parseInt(row['年龄'] || row['age'] || row['Age'] || 0)
  if (age >= 60 && !tags.includes('老年') && !tags.includes('高龄')) {
    // 不自动加标签，避免冗余
  }
  return tags
}

function handleFileChange(uploadFile: UploadFile) {
  const file = uploadFile.raw
  if (!file) return

  const fileName = file.name.toLowerCase()
  if (fileName.endsWith('.csv')) {
    // CSV 处理
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      parseCSV(text)
    }
    reader.readAsText(file)
  } else {
    // Excel (.xlsx/.xls) 处理
    const reader = new FileReader()
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer)
      parseExcel(data)
    }
    reader.readAsArrayBuffer(file)
  }
}

function parseCSV(text: string) {
  const lines = text.split('\n').filter(line => line.trim())
  if (lines.length < 2) {
    importResult.value = '文件格式错误或数据为空'
    importSuccess.value = false
    return
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  const data = lines.slice(1).map(line => {
    // 处理 CSV 中的引号包裹字段
    const values: string[] = []
    let current = ''
    let inQuotes = false
    for (const ch of line) {
      if (ch === '"') {
        inQuotes = !inQuotes
      } else if (ch === ',' && !inQuotes) {
        values.push(current.trim())
        current = ''
      } else {
        current += ch
      }
    }
    values.push(current.trim())

    const row: any = {}
    headers.forEach((h, i) => {
      row[h] = values[i] || ''
    })
    return row
  })

  processPreviewData(data)
}

function parseExcel(data: Uint8Array) {
  try {
    const workbook = XLSX.read(data, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' })
    
    if (jsonData.length === 0) {
      importResult.value = 'Excel 文件中没有数据'
      importSuccess.value = false
      return
    }

    processPreviewData(jsonData as any[])
  } catch (err) {
    importResult.value = 'Excel 解析失败: ' + (err as Error).message
    importSuccess.value = false
  }
}

function processPreviewData(data: any[]) {
  // 标准化字段名（支持中英文列名）
  const normalizedData = data.map(row => {
    const normalized: any = {}
    for (const [key, val] of Object.entries(row)) {
      // 映射常见的中文列名到标准字段
      const mappedKey = mapColumnName(key)
      normalized[mappedKey] = val
    }
    // 检测标签
    normalized._tags = detectTags(row)
    return normalized
  })

  previewData.value = normalizedData
  previewColumns.value = Object.keys(data[0] || {})
}

function mapColumnName(col: string): string {
  const map: Record<string, string> = {
    '组别': 'naturalGroup',
    '自然组': 'naturalGroup',
    '小组': 'naturalGroup',
    '姓名': 'name',
    '名称': 'name',
    '身份证号': 'idCard',
    '身份证': 'idCard',
    '身份证号码': 'idCard',
    '手机号': 'phone',
    '手机号码': 'phone',
    '联系电话': 'phone',
    '电话': 'phone',
    '性别': 'gender',
    '年龄': 'age',
    '出生日期': 'birthDate',
    '生日': 'birthDate',
    '与户主关系': 'relationToHead',
    '关系': 'relationToHead',
    '户号': 'householdId',
    '户编号': 'householdId',
    '政治面貌': 'politicalStatus',
    '学历': 'education',
    '文化程度': 'education',
    '职业': 'occupation',
    '工作': 'occupation',
  }
  return map[col] || col
}

async function confirmImport() {
  importing.value = true
  try {
    let successCount = 0
    for (const item of previewData.value) {
      const age = parseInt(item.age || item['年龄'] || 0) || 30
      const residentData = {
        naturalGroup: item.naturalGroup || item['自然组'] || '',
        name: item.name || item['姓名'] || '',
        idCard: item.idCard || item['身份证号'] || item['身份证'] || '',
        phone: item.phone || item['手机号'] || item['联系电话'] || '',
        gender: item.gender || item['性别'] || '男',
        age,
        birthDate: item.birthDate || item['出生日期'] || '',
        relationToHead: item.relationToHead || item['与户主关系'] || '户主',
        householdId: item.householdId || item['户号'] || '',
        isPartyMember: item._tags?.includes('党员') ? 1 : 0,
        isDibao: item._tags?.includes('低保') ? 1 : 0,
        isWubao: item._tags?.includes('五保') ? 1 : 0,
        isDisabled: item._tags?.includes('残疾') ? 1 : 0,
        isElderly: age >= 60 ? 1 : 0,
        isVeteran: item._tags?.includes('退役军人') ? 1 : 0,
        isMonitored: item._tags?.includes('监测户') ? 1 : 0,
        isMigrantWorker: item._tags?.includes('务工人员') ? 1 : 0,
        isStudent: item._tags?.includes('学生') || age < 18 ? 1 : 0,
        isWorkingAge: age >= 18 && age < 60 ? 1 : 0,
        isPermanent: 1,
        politicalStatus: item._tags?.includes('党员') ? '党员' : (item.politicalStatus || item['政治面貌'] || '群众'),
        education: item.education || item['学历'] || item['文化程度'] || '',
        occupation: item.occupation || item['职业'] || item['工作'] || '',
        status: '正常'
      }
      
      if (residentData.name) {
        await appStore.addResident(residentData)
        successCount++
      }
    }
    
    importResult.value = `成功导入 ${successCount} 条居民数据`
    importSuccess.value = true
    previewData.value = []
    previewColumns.value = []
  } catch (err) {
    importResult.value = '导入失败: ' + (err as Error).message
    importSuccess.value = false
  } finally {
    importing.value = false
  }
}
</script>

<style scoped>
.text-muted {
  color: #999;
  font-size: 12px;
}
</style>
