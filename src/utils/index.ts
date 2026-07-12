import type { Component } from 'vue'

/** 格式化金额 */
export function formatMoney(val: number): string {
  return `¥${val.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`
}

/** 格式化日期 */
export function formatDate(date: string | Date, fmt = 'YYYY-MM-DD'): string {
  const d = new Date(date)
  const o: Record<string, number> = {
    'Y+': d.getFullYear(),
    'M+': d.getMonth() + 1,
    'D+': d.getDate(),
    'H+': d.getHours(),
    'm+': d.getMinutes(),
    's+': d.getSeconds(),
  }
  let result = fmt
  for (const [k, v] of Object.entries(o)) {
    result = result.replace(new RegExp(`(${k})`, 'g'), String(v).padStart(2, '0'))
  }
  return result
}

/** 计算年龄 */
export function calcAge(birthDate: string): number {
  const birth = new Date(birthDate)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

/** 拼音首字母提取（简化版） */
export function getPinyinInitials(name: string): string {
  const map: Record<string, string> = {
    '张': 'Z', '李': 'L', '王': 'W', '赵': 'Z', '刘': 'L',
    '陈': 'C', '杨': 'Y', '周': 'Z', '吴': 'W', '郑': 'Z',
    '孙': 'S', '马': 'M', '朱': 'Z', '胡': 'H', '郭': 'G',
    '何': 'H', '高': 'G', '林': 'L', '罗': 'L', '梁': 'L',
    '宋': 'S', '唐': 'T', '韩': 'H', '曹': 'C', '许': 'X',
    '邓': 'D', '冯': 'F', '萧': 'X', '程': 'C', '蔡': 'C',
    '彭': 'P', '潘': 'P', '袁': 'Y', '于': 'Y', '董': 'D',
    '余': 'Y', '苏': 'S', '叶': 'Y', '吕': 'L', '魏': 'W',
    '蒋': 'J', '田': 'T', '杜': 'D', '丁': 'D', '沈': 'S',
    '任': 'R', '姚': 'Y', '卢': 'L', '傅': 'F', '钟': 'Z',
    '崔': 'C', '廖': 'L', '谭': 'T', '汪': 'W', '范': 'F',
    '金': 'J', '方': 'F', '石': 'S', '夏': 'X', '熊': 'X',
    '秦': 'Q', '陆': 'L', '段': 'D', '侯': 'H', '贾': 'J',
  }
  const firstChar = name.charAt(0)
  return map[firstChar] || firstChar.toUpperCase()
}

/** 导出表格为 Excel */
export async function exportToExcel(data: Record<string, any>[], filename: string) {
  const XLSX = await import('xlsx')
  const { saveAs } = await import('file-saver')
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), `${filename}.xlsx`)
}

/** 解析导入的 Excel 文件 */
export async function parseExcel(file: File): Promise<Record<string, any>[]> {
  const XLSX = await import('xlsx')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        const json = XLSX.utils.sheet_to_json(firstSheet)
        resolve(json as Record<string, any>[])
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

/** 获取标签颜色 */
export function getTagType(status: string): string {
  const map: Record<string, string> = {
    '待处理': 'danger',
    '处理中': 'warning',
    '已完成': 'success',
    '已办结': 'success',
    '已化解': 'success',
    '已批准': 'success',
    '已驳回': 'danger',
    '待审批': 'warning',
    '已缴': 'success',
    '未缴': 'danger',
    '享受中': 'success',
    '已停止': 'info',
    '待审核': 'warning',
    '正常': 'success',
    '迁出': 'warning',
    '死亡': 'danger',
    '高': 'danger',
    '中': 'warning',
    '低': 'info',
    '一般': 'info',
    '严重': 'warning',
    '特别严重': 'danger',
    '启用': 'success',
    '禁用': 'danger',
    '收入': 'success',
    '支出': 'danger',
  }
  return map[status] || 'info'
}

/** 菜单项接口 */
export interface MenuItem {
  path: string
  title: string
  icon: Component | string
  children?: MenuItem[]
  roles?: string[]
  hidden?: boolean
}
