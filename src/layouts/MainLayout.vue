<template>
  <el-container class="layout-root">
    <el-aside width="248px" class="sidebar">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <el-icon :size="22"><TrendCharts /></el-icon>
        </div>
        <div>
          <div class="brand-title">职业规划</div>
          <div class="brand-sub">Career Studio</div>
        </div>
      </div>
      <el-menu
        :default-active="active"
        router
        class="side-menu"
        background-color="transparent"
        text-color="#475569"
      >
        <div class="menu-section-label">导航</div>
        <el-menu-item index="/">
          <el-icon><Odometer /></el-icon>
          <span>工作台</span>
        </el-menu-item>
        <el-menu-item index="/jobs">
          <el-icon><Briefcase /></el-icon>
          <span>{{ auth.isAdmin ? '岗位管理' : '岗位浏览' }}</span>
        </el-menu-item>
        <el-menu-item index="/matching">
          <el-icon><Connection /></el-icon>
          <span>人岗匹配</span>
        </el-menu-item>
        <el-menu-item index="/career">
          <el-icon><Guide /></el-icon>
          <span>职业规划</span>
        </el-menu-item>
        <el-menu-item index="/resume">
          <el-icon><Document /></el-icon>
          <span>简历中心</span>
        </el-menu-item>
        <el-menu-item index="/analysis">
          <el-icon><DataAnalysis /></el-icon>
          <span>能力分析</span>
        </el-menu-item>
        <el-menu-item index="/reports">
          <el-icon><Notebook /></el-icon>
          <span>报告中心</span>
        </el-menu-item>
        <el-menu-item index="/ai">
          <el-icon><Cpu /></el-icon>
          <span>AI 助手</span>
        </el-menu-item>
        <el-menu-item index="/hot-jobs">
          <el-icon><TrendCharts /></el-icon>
          <span>岗位热度</span>
        </el-menu-item>
        <el-menu-item index="/interview">
          <el-icon><Microphone /></el-icon>
          <span>模拟面试</span>
        </el-menu-item>

        <template v-if="auth.isAdmin">
          <div class="menu-section-label">管理</div>
          <el-menu-item index="/students">
            <el-icon><User /></el-icon>
            <span>学生档案</span>
          </el-menu-item>
          <el-menu-item index="/admin/users">
            <el-icon><Setting /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
        </template>
      </el-menu>
      <div class="sidebar-footer">
          <div class="user-chip">
            <div class="avatar-container" @click="triggerAvatarUpload">
              <el-avatar :size="38" class="avatar">{{ initials }}</el-avatar>
              <input
                ref="avatarInput"
                type="file"
                accept="image/*"
                style="display: none"
                @change="handleAvatarUpload"
              />
              <div class="avatar-upload-overlay">
                <el-icon><Camera /></el-icon>
              </div>
            </div>
            <div class="user-meta">
              <div class="name">{{ auth.userInfo?.username || '用户' }}</div>
              <div class="role">{{ roleLabel }}</div>
            </div>
          </div>
          <el-button class="logout-btn" text type="primary" @click="onLogout">
            <el-icon><SwitchButton /></el-icon>
            退出
          </el-button>
        </div>
    </el-aside>
    <el-container direction="vertical" class="main-wrap">
      <el-header class="top-bar">
        <div class="top-inner">
          <div class="breadcrumb-area">
            <span class="page-crumb">{{ currentTitle }}</span>
          </div>
          <div class="top-actions">
            <el-input
              v-model="searchQ"
              class="top-search"
              placeholder="搜索页面与功能…"
              clearable
              :prefix-icon="Search"
            />
            <el-tooltip content="通知" placement="bottom">
              <el-button class="icon-btn" circle plain>
                <el-icon><Bell /></el-icon>
              </el-button>
            </el-tooltip>
            <el-dropdown trigger="click">
              <span class="user-dropdown-trigger">
                <el-avatar class="top-avatar" :size="36">{{ initials }}</el-avatar>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item disabled>
                    {{ auth.userInfo?.username || '用户' }}（{{ roleLabel }}）
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="onLogout">
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>
      <el-main class="content content-ambient">
        <div class="ambient-blobs" aria-hidden="true">
          <span class="ambient-blob cp-ambient-blob ab1" />
          <span class="ambient-blob cp-ambient-blob ab2" />
        </div>
        <div class="content-inner">
          <router-view v-slot="{ Component }">
            <transition name="fade">
              <component :is="Component" :key="route.fullPath" />
            </transition>
          </router-view>
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Bell, TrendCharts, Odometer, Briefcase, Connection, Guide, Document, DataAnalysis, Notebook, Cpu, Microphone, User, Setting, Camera, SwitchButton } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const searchQ = ref('')

const active = computed(() => route.path)
const currentTitle = computed(() => route.meta.title || '')

const initials = computed(() => {
  const n = auth.userInfo?.username
  return n ? n.slice(0, 2).toUpperCase() : 'U'
})

const roleLabel = computed(() => {
  const r = auth.userInfo?.role
  const map = { ADMIN: '管理员', SUPER_ADMIN: '超级管理员', USER: '用户', GUEST: '访客' }
  return map[r] || r || '—'
})

async function onLogout() {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
    await auth.logout()
    ElMessage.success('已退出登录')
    router.replace({ name: 'login' })
  } catch {
    /* cancel */
  }
}

// 头像上传功能
const avatarInput = ref(null)

function triggerAvatarUpload() {
  avatarInput.value?.click()
}

function handleAvatarUpload(event) {
  const file = event.target.files[0]
  if (!file) return
  
  // 检查文件大小
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('头像文件大小不能超过2MB')
    return
  }
  
  // 检查文件类型
  if (!file.type.startsWith('image/')) {
    ElMessage.error('请选择图片文件')
    return
  }
  
  // 读取文件并显示预览
  const reader = new FileReader()
  reader.onload = function(e) {
    // 这里可以更新用户头像
    ElMessage.success('头像上传成功')
    // 实际项目中，这里应该调用后端API上传图片
    // 然后更新用户头像URL
  }
  reader.readAsDataURL(file)
  
  // 重置文件输入，以便可以选择同一个文件
  event.target.value = ''
}
</script>

<style scoped>
.layout-root {
  min-height: 100vh;
  background: transparent;
}

.sidebar {
  background: var(--cp-sidebar);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  display: flex;
  flex-direction: column;
  padding: 0 0 18px;
  border-right: 1px solid var(--cp-border-light);
  box-shadow: 4px 0 24px rgba(15, 23, 42, 0.04);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 18px 20px;
  border-bottom: 1px solid var(--cp-border-light);
}

.brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: linear-gradient(145deg, #e1f5fe 0%, #e0f7f4 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  border: 1px solid rgba(165, 214, 228, 0.55);
  box-shadow: 0 2px 10px rgba(45, 160, 150, 0.08);
}

.brand-title {
  color: var(--cp-text);
  font-weight: 650;
  font-size: 1.04rem;
  letter-spacing: -0.02em;
}

.brand-sub {
  color: var(--cp-muted);
  font-size: 0.72rem;
  margin-top: 3px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.side-menu {
  flex: 1;
  border-right: none !important;
  padding: 12px 10px;
}

.side-menu :deep(.el-menu-item) {
  border-radius: var(--cp-radius-sm);
  margin: 2px 0;
  height: 44px;
}

.sidebar-footer {
  padding: 16px 14px 0;
  border-top: 1px solid var(--cp-border-light);
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.avatar-container {
  position: relative;
  cursor: pointer;
}

.avatar {
  background: linear-gradient(135deg, #e1f5fe, #e0f7f4) !important;
  color: var(--cp-saas) !important;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid var(--cp-border-light);
  transition: all 0.3s ease;
}

.avatar-container:hover .avatar {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.avatar-upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  color: white;
}

.avatar-container:hover .avatar-upload-overlay {
  opacity: 1;
}

.user-meta .name {
  color: var(--cp-text);
  font-size: 0.88rem;
  font-weight: 650;
}

.user-meta .role {
  color: var(--cp-muted);
  font-size: 0.74rem;
}

.menu-section-label {
  padding: 14px 16px 8px;
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--cp-muted-soft);
}

.logout-btn {
  width: 100%;
  justify-content: center;
  color: var(--cp-muted) !important;
}

.main-wrap {
  min-height: 100vh;
  /* 透出 body 图二大背景，避免叠另一套灰渐变 */
  background: transparent;
}

.top-bar {
  height: 60px !important;
  padding: 0 !important;
  background: rgba(224, 247, 250, 0.78);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid rgba(165, 214, 228, 0.45);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.65) inset;
}

.top-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  height: 100%;
  padding: 0 var(--cp-space-page);
  box-sizing: border-box;
}

.page-crumb {
  font-weight: 650;
  color: var(--cp-text);
  font-size: 1.05rem;
  letter-spacing: -0.03em;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.top-search {
  width: min(280px, 36vw);
}

.top-search :deep(.el-input__wrapper) {
  border-radius: 999px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
}

.icon-btn {
  border-color: var(--cp-border-light) !important;
}

.top-avatar {
  background: linear-gradient(135deg, #e1f5fe, #e0f7f4);
  color: var(--cp-saas);
  font-weight: 700;
  font-size: 13px;
  border: 1px solid var(--cp-border-light);
  cursor: default;
}

.user-dropdown-trigger {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
}

.content-ambient {
  position: relative;
  /* 避免 overflow:hidden 与过渡层叠导致子页面偶发不绘制 */
  overflow-x: hidden;
  overflow-y: visible;
}

.ambient-blobs {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.ambient-blob.ab1 {
  width: 220px;
  height: 220px;
  background: rgba(125, 211, 252, 0.42);
  top: -12%;
  right: -5%;
  animation-delay: 0s;
}

.ambient-blob.ab2 {
  width: 160px;
  height: 160px;
  background: rgba(153, 246, 228, 0.32);
  bottom: 5%;
  left: -3%;
  animation-delay: -6s;
}

.content {
  padding: var(--cp-space-page);
  padding-bottom: 48px;
  max-width: 1320px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.content-inner {
  position: relative;
  z-index: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .top-search {
    display: none;
  }
}

@media (max-width: 640px) {
  .top-avatar {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.15s ease;
  }

  .fade-enter-from,
  .fade-leave-to {
    transform: none;
  }
}
</style>
