import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const TOKEN_KEY = 'cp_token'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '',
  timeout: 120000,
})

http.interceptors.request.use((config) => {
  const t = localStorage.getItem(TOKEN_KEY)
  if (t) {
    config.headers.Authorization = `Bearer ${t}`
    console.log(`[HTTP] 请求 ${config.url} 携带 token`)
  } else {
    console.warn(`[HTTP] 请求 ${config.url} 没有 token`)
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  async (err) => {
    const data = err.response?.data
    const msg = data?.message || data?.error || err.message || '请求失败'
    if (err.response?.status === 401 || err.response?.status === 403) {
      const { useAuthStore } = await import('@/stores/auth')
      useAuthStore().clearAuth()
      const onLogin = router.currentRoute.value?.name === 'login'
      if (!onLogin) router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
      ElMessage.error('登录已过期，请重新登录')
    } else if (err.response?.status === 404) {
      console.warn('[HTTP] 404:', err.config?.url, msg)
    } else {
      ElMessage.error(typeof msg === 'string' ? msg : '请求失败')
    }
    return Promise.reject(err)
  }
)

export default http
