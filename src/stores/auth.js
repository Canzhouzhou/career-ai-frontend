import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import http from '@/api/http'

const TOKEN_KEY = 'cp_token'
const REFRESH_KEY = 'cp_refresh'
const USER_KEY = 'cp_user'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const refreshToken = ref(localStorage.getItem(REFRESH_KEY) || '')
  const userInfo = ref(JSON.parse(localStorage.getItem(USER_KEY) || 'null'))

  const isAuthenticated = computed(() => !!token.value)

  const isAdmin = computed(() => {
    const r = userInfo.value?.role
    return r === 'ADMIN' || r === 'SUPER_ADMIN'
  })

  function setAuth(payload) {
    token.value = payload.token || ''
    refreshToken.value = payload.refreshToken || ''
    userInfo.value = payload.userInfo || null
    if (token.value) localStorage.setItem(TOKEN_KEY, token.value)
    else localStorage.removeItem(TOKEN_KEY)
    if (refreshToken.value) localStorage.setItem(REFRESH_KEY, refreshToken.value)
    else localStorage.removeItem(REFRESH_KEY)
    if (userInfo.value) localStorage.setItem(USER_KEY, JSON.stringify(userInfo.value))
    else localStorage.removeItem(USER_KEY)
  }

  function clearAuth() {
    token.value = ''
    refreshToken.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(USER_KEY)
  }

  async function login(body) {
    const { data } = await http.post('/api/user/login', body)
    if (data.success && data.token) {
      setAuth(data)
    }
    return data
  }

  async function register(body) {
    const { data } = await http.post('/api/user/register', body)
    if (data.success && data.token) {
      setAuth(data)
    }
    return data
  }

  async function verify() {
    const { data } = await http.get('/api/user/verify')
    userInfo.value = data
    localStorage.setItem(USER_KEY, JSON.stringify(data))
    return data
  }

  async function logout() {
    try {
      await http.post('/api/user/logout')
    } catch {
      /* ignore */
    }
    clearAuth()
  }

  return {
    token,
    refreshToken,
    userInfo,
    isAuthenticated,
    isAdmin,
    setAuth,
    clearAuth,
    login,
    register,
    verify,
    logout,
  }
})
