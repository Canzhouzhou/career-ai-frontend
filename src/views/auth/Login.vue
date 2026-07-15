<template>
  <div class="auth-page">
    <div class="auth-blobs" aria-hidden="true">
      <span class="cp-ambient-blob auth-a" />
      <span class="cp-ambient-blob auth-b" />
      <span class="cp-ambient-blob auth-c" />
    </div>
    <div class="auth-foreground">
    <div class="auth-panel">
      <div class="hero">
        <h1>AI 职业规划助手</h1>
        <p>学生画像 · 岗位匹配 · 成长路径 · 智能报告</p>
        <ul class="features">
          <li>四维度人岗匹配分析</li>
          <li>职业发展路径与瓶颈诊断</li>
          <li>简历解析与能力画像</li>
        </ul>
      </div>
      <div class="form-card cp-card">
        <h2>登录</h2>
        <p class="hint">使用用户名或邮箱作为账号</p>
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="submit">
          <el-form-item label="账号" prop="account">
            <el-input v-model="form.account" placeholder="用户名或邮箱" clearable />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="form.password" type="password" show-password placeholder="密码" />
          </el-form-item>
          <el-button type="primary" class="submit-btn" native-type="submit" :loading="loading" round>
            登录
          </el-button>
        </el-form>
        <div class="foot">
          还没有账号？
          <router-link to="/register">立即注册</router-link>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const formRef = ref()
const loading = ref(false)
const form = reactive({
  account: '',
  password: '',
})

const rules = {
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function submit() {
  await formRef.value?.validate().catch(() => null)
  if (!form.account || !form.password) return
  loading.value = true
  try {
    const res = await auth.login({ account: form.account, password: form.password })
    if (res.success) {
      ElMessage.success(res.message || '登录成功')
      const redirect = route.query.redirect || '/'
      router.replace(typeof redirect === 'string' ? redirect : '/')
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  /* 图二大背景 */
  background: var(--cp-page-bg);
}

.auth-panel {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 0;
  max-width: 960px;
  width: 100%;
  border-radius: var(--cp-radius);
  overflow: hidden;
  box-shadow: var(--cp-shadow-md);
  border: 1px solid rgba(165, 214, 228, 0.4);
  background: rgba(224, 247, 250, 0.5);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.hero {
  padding: 48px 40px;
  border-right: 1px solid rgba(165, 214, 228, 0.45);
  /* 图三色雾面 */
  background: linear-gradient(
    165deg,
    rgba(225, 245, 254, 0.92) 0%,
    rgba(224, 247, 244, 0.88) 50%,
    rgba(232, 250, 248, 0.9) 100%
  );
  color: var(--cp-text);
}

.hero h1 {
  margin: 0 0 12px;
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--cp-text);
  letter-spacing: -0.03em;
}

.hero p {
  margin: 0 0 24px;
  font-size: 0.95rem;
  color: var(--cp-muted);
  line-height: 1.55;
}

.features {
  margin: 0;
  padding-left: 20px;
  line-height: 2;
  font-size: 0.9rem;
  color: var(--cp-muted-soft);
}

.form-card {
  padding: 40px 36px;
  background: var(--cp-card);
}

.form-card h2 {
  margin: 0 0 8px;
  font-size: 1.4rem;
  color: var(--cp-text);
}

.hint {
  color: var(--cp-muted);
  font-size: 0.85rem;
  margin: 0 0 20px;
}

.submit-btn {
  width: 100%;
  margin-top: 8px;
  height: 44px;
  font-size: 1rem;
}

.foot {
  margin-top: 20px;
  text-align: center;
  font-size: 0.9rem;
  color: var(--cp-muted);
}

.foot a {
  color: var(--cp-accent);
  font-weight: 600;
  text-decoration: none;
}

.foot a:hover {
  text-decoration: underline;
}

@media (max-width: 820px) {
  .auth-panel {
    grid-template-columns: 1fr;
  }

  .hero {
    padding: 32px 28px;
    border-right: none;
    border-bottom: 1px solid var(--cp-border-light);
  }
}
</style>
