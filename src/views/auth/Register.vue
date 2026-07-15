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
        <h1>加入职业规划平台</h1>
        <p>注册后即可使用档案管理、智能匹配与报告导出等能力。</p>
      </div>
      <div class="form-card cp-card">
        <h2>注册账号</h2>
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="submit">
          <el-form-item label="用户名" prop="username">
            <el-input v-model="form.username" placeholder="3-20 位字符" clearable />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="form.email" placeholder="如：example@domain.com" clearable />
          </el-form-item>
          <el-form-item label="手机号（选填）" prop="phone">
            <el-input v-model="form.phone" clearable />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="form.password" type="password" show-password placeholder="6-20 位" />
          </el-form-item>
          <el-form-item label="验证码" prop="verificationCode">
            <div class="captcha-row">
              <el-input v-model="form.verificationCode" placeholder="右侧图形验证码" clearable />
              <div class="captcha-box" @click="loadCaptcha">
                <img v-if="captchaImg" :src="captchaImg" alt="验证码" />
                <span v-else class="placeholder">点击获取</span>
              </div>
            </div>
          </el-form-item>
          <el-button type="primary" class="submit-btn" native-type="submit" :loading="loading" round>
            注册并登录
          </el-button>
        </el-form>
        <div class="foot">
          已有账号？
          <router-link to="/login">去登录</router-link>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { fetchCaptcha } from '@/api/captcha'

const router = useRouter()
const auth = useAuthStore()

const formRef = ref()
const loading = ref(false)
const captchaImg = ref('')
const captchaId = ref('')

const form = reactive({
  username: '',
  email: '',
  phone: '',
  password: '',
  verificationCode: '',
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  verificationCode: [{ required: true, message: '请输入验证码', trigger: 'blur' }],
}

async function loadCaptcha() {
  try {
    const { data } = await fetchCaptcha()
    captchaId.value = data.captchaId || ''
    const img = data.captchaImage
    captchaImg.value = img && img.startsWith('data:') ? img : img ? `data:image/png;base64,${img}` : ''
  } catch {
    captchaId.value = ''
    captchaImg.value = ''
  }
}

async function submit() {
  await formRef.value?.validate().catch(() => null)
  if (!captchaId.value) {
    ElMessage.warning('请先获取验证码')
    return
  }
  loading.value = true
  try {
    const res = await auth.register({
      username: form.username,
      email: form.email,
      phone: form.phone || undefined,
      password: form.password,
      captchaId: captchaId.value,
      verificationCode: form.verificationCode,
    })
    if (res.success) {
      ElMessage.success(res.message || '注册成功')
      router.replace('/')
    } else {
      ElMessage.error(res.message || '注册失败')
      loadCaptcha()
    }
  } catch {
    loadCaptcha()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadCaptcha()
})
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 16px;
  background: var(--cp-page-bg);
}

.auth-panel {
  display: grid;
  grid-template-columns: 1fr 420px;
  max-width: 980px;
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
  font-size: 1.55rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--cp-text);
}

.hero p {
  margin: 0;
  line-height: 1.65;
  color: var(--cp-muted);
}

.form-card {
  padding: 36px 32px;
  background: var(--cp-card);
}

.form-card h2 {
  margin: 0 0 20px;
  color: var(--cp-text);
}

.captcha-row {
  display: flex;
  gap: 12px;
  width: 100%;
  align-items: center;
}

.captcha-row .el-input {
  flex: 1;
}

.captcha-box {
  width: 120px;
  height: 40px;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  background: var(--el-fill-color-blank);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--cp-border-light);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}

.captcha-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder {
  font-size: 0.75rem;
  color: var(--cp-muted);
}

.submit-btn {
  width: 100%;
  margin-top: 8px;
  height: 44px;
}

.foot {
  margin-top: 16px;
  text-align: center;
  font-size: 0.9rem;
  color: var(--cp-muted);
}

.foot a {
  color: var(--cp-accent);
  font-weight: 600;
  text-decoration: none;
}

@media (max-width: 860px) {
  .auth-panel {
    grid-template-columns: 1fr;
  }

  .hero {
    border-right: none;
    border-bottom: 1px solid var(--cp-border-light);
  }
}
</style>
