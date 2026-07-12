const BASE_URL = '/api'

interface RequestOptions {
  method?: string
  body?: any
  headers?: Record<string, string>
}

async function request<T = any>(url: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {} } = options
  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  }
  if (body && method !== 'GET') {
    config.body = JSON.stringify(body)
  }
  const response = await fetch(`${BASE_URL}${url}`, config)
  const result = await response.json()
  if (!result.success) {
    throw new Error(result.message || '请求失败')
  }
  return result.data
}

export const api = {
  get: <T = any>(url: string) => request<T>(url),
  post: <T = any>(url: string, body?: any) => request<T>(url, { method: 'POST', body }),
  put: <T = any>(url: string, body?: any) => request<T>(url, { method: 'PUT', body }),
  delete: <T = any>(url: string) => request<T>(url, { method: 'DELETE' }),
  upload: async <T = any>(url: string, file: File): Promise<T> => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await fetch(`${BASE_URL}${url}`, {
      method: 'POST',
      body: formData,
    })
    const result = await response.json()
    if (!result.success) {
      throw new Error(result.message || '上传失败')
    }
    return result
  },
}

export default api
