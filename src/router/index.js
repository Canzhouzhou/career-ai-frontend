import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { guest: true, title: '登录' },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/auth/Register.vue'),
    meta: { guest: true, title: '注册' },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'dashboard', component: () => import('@/views/Dashboard.vue'), meta: { title: '工作台' } },
      { path: 'students', name: 'students', component: () => import('@/views/Students.vue'), meta: { title: '学生档案', requiresAdmin: true } },
      { path: 'jobs', name: 'jobs', component: () => import('@/views/Jobs.vue'), meta: { title: '岗位管理' } },
      { path: 'matching', name: 'matching', component: () => import('@/views/Matching.vue'), meta: { title: '人岗匹配' } },
      { path: 'career', name: 'career', component: () => import('@/views/Career.vue'), meta: { title: '职业规划' } },
      { path: 'resume', name: 'resume', component: () => import('@/views/Resume.vue'), meta: { title: '简历中心' } },
      { path: 'analysis', name: 'analysis', component: () => import('@/views/Analysis.vue'), meta: { title: '能力分析' } },
      { path: 'reports', name: 'reports', component: () => import('@/views/Reports.vue'), meta: { title: '报告中心' } },
      { path: 'ai', name: 'ai', component: () => import('@/views/AiCenter.vue'), meta: { title: 'AI 助手' } },
      { path: 'hot-jobs', name: 'hot-jobs', component: () => import('@/views/HotJobs.vue'), meta: { title: '岗位热度' } },
      {
        path: 'interview',
        name: 'interview',
        component: () => import('@/views/MockInterview.vue'),
        meta: { title: '模拟面试' },
      },
      {
        path: 'admin/users',
        name: 'admin-users',
        component: () => import('@/views/admin/Users.vue'),
        meta: { title: '用户管理', requiresAdmin: true },
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  document.title = to.meta.title ? `${to.meta.title} · AI 职业规划` : 'AI 职业规划助手'

  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth)
  const requiresAdmin = to.matched.some((r) => r.meta.requiresAdmin)

  if (requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
    return
  }
  if (to.meta.guest && auth.isAuthenticated) {
    next({ name: 'dashboard' })
    return
  }
  if (requiresAdmin && !auth.isAdmin) {
    next({ name: 'dashboard' })
    return
  }
  next()
})

export default router
