<template>
  <div class="excel-upload">
    <el-button size="small" type="success" @click="handleDownloadTemplate">
      <el-icon><Download /></el-icon> 下载模板
    </el-button>
    <el-upload
      :show-file-list="false"
      :before-upload="handleUpload"
      accept=".xlsx,.xls,.csv"
    >
      <el-button size="small" type="primary">
        <el-icon><Upload /></el-icon> 上传Excel
      </el-button>
    </el-upload>

    <!-- 预览对话框 -->
    <el-dialog v-model="previewVisible" title="数据预览" width="800px" top="5vh">
      <el-alert
        title="请确认以下数据无误后点击确认导入"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 12px"
      />
      <el-table :data="previewData" border max-height="400" style="width: 100%" size="small">
        <el-table-column type="index" label="序号" width="60" fixed />
        <el-table-column
          v-for="col in previewColumns"
          :key="col"
          :prop="col"
          :label="col"
          min-width="120"
          show-overflow-tooltip
        />
      </el-table>
      <template #footer>
        <el-button @click="previewVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmImport" :loading="importing">
          确认导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { parseExcel, exportToExcel } from '@/utils'

const props = defineProps<{
  /** 服务类型标识，用于过滤 */
  serviceType: string
  /** 模板列定义：{ label: '列名', prop: '字段名' } */
  templateColumns: { label: string; prop: string }[]
  /** 导入回调，接收解析后的数据 */
  onImport: (data: Record<string, any>[]) => void
}>()

const previewVisible = ref(false)
const previewData = ref<Record<string, any>[]>([])
const previewColumns = ref<string[]>([])
const importing = ref(false)

/** 下载模板 */
async function handleDownloadTemplate() {
  const templateData = [{}]
  // 用列名作为表头生成空模板
  const headerRow: Record<string, any> = {}
  props.templateColumns.forEach(col => {
    headerRow[col.label] = ''
  })
  await exportToExcel([headerRow], `${props.serviceType}_导入模板`)
  ElMessage.success('模板下载成功')
}

/** 上传文件 */
async function handleUpload(file: File): Promise<boolean> {
  try {
    const data = await parseExcel(file)
    if (!data || data.length === 0) {
      ElMessage.warning('文件为空或格式不正确')
      return false
    }
    // 提取列名
    previewColumns.value = Object.keys(data[0])
    previewData.value = data
    previewVisible.value = true
  } catch (err) {
    ElMessage.error('文件解析失败：' + (err as Error).message)
  }
  return false // 阻止自动上传
}

/** 确认导入 */
async function confirmImport() {
  importing.value = true
  try {
    // 将预览数据映射为标准格式
    const mappedData = previewData.value.map(row => {
      const item: Record<string, any> = {
        serviceType: props.serviceType,
        status: '享受中',
        startDate: new Date().toISOString().split('T')[0],
      }
      props.templateColumns.forEach(col => {
        // 尝试匹配中文字段名或英文字段名
        const val = row[col.label] ?? row[col.prop] ?? ''
        item[col.prop] = val
      })
      return item
    })
    props.onImport(mappedData)
    ElMessage.success(`成功导入 ${mappedData.length} 条数据`)
    previewVisible.value = false
  } catch (err) {
    ElMessage.error('导入失败：' + (err as Error).message)
  } finally {
    importing.value = false
  }
}
</script>

<style scoped>
.excel-upload {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
