<template>
  <div class="mi-page page-shell">
    <div class="mi-hero">
      <h1 class="page-title">模拟面试</h1>
      <p class="page-desc">AI 根据你的简历扮演 HR 连续提问，支持文字或语音作答。结束后生成表现分析与改进建议。</p>
      <div class="mi-actions">
        <el-button type="primary" :loading="starting" :disabled="!!session && session.status === 'IN_PROGRESS'" @click="start">
          开始新面试
        </el-button>
        <el-button v-if="session?.status === 'IN_PROGRESS'" type="primary" plain @click="doFinish">结束并生成报告</el-button>
      </div>
    </div>

    <div v-if="session" class="mi-chat cp-card">
      <div class="mi-status">
        <span>状态：{{ session.status === 'COMPLETED' ? '已完成' : '进行中' }}</span>
        <span v-if="session.id">会话 #{{ session.id }}</span>
      </div>
      <div ref="scrollRef" class="mi-scroll">
        <div v-for="(m, i) in parsedMessages" :key="i" :class="['mi-bubble', m.role]">
          <div class="mi-inner">{{ m.content }}</div>
        </div>
        <div v-if="replying" class="mi-bubble assistant">
          <div class="mi-inner muted">面试官思考中…</div>
        </div>
      </div>
      <div v-if="session.status === 'IN_PROGRESS'" class="mi-composer">
        <el-input
          v-model="input"
          type="textarea"
          :rows="3"
          placeholder="输入你的回答，或点击下方使用语音"
        />
        <div class="mi-bar">
          <el-button
            :type="listening ? 'danger' : 'default'"
            :disabled="!speechSupported"
            @click="toggleSpeech"
          >
            {{ listening ? '停止聆听' : '语音输入' }}
          </el-button>
          <el-button type="primary" :loading="replying" @click="sendReply">发送回答</el-button>
        </div>
        <p v-if="!speechSupported" class="hint">当前浏览器不支持语音输入，请改用文字。</p>
      </div>
      <div v-if="session.finalReport" class="mi-report cp-card">
        <h3>面试反馈报告</h3>
        <div class="report-body">{{ session.finalReport }}</div>
      </div>
    </div>

    <div class="cp-card mi-side">
      <h3 class="sub-title">历史记录</h3>
      <el-scrollbar max-height="280px">
        <div v-if="!past.length" class="muted">暂无记录</div>
        <div v-for="p in past" :key="p.id" class="past-row" @click="loadSession(p.id)">
          <span>#{{ p.id }}</span>
          <el-tag size="small" :type="p.status === 'COMPLETED' ? 'success' : 'info'">{{ p.status }}</el-tag>
          <span class="muted">{{ p.createdAt }}</span>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { mockInterviewApi } from '@/api/mockInterview'

const session = ref(null)
const input = ref('')
const starting = ref(false)
const replying = ref(false)
const scrollRef = ref(null)
const past = ref([])
const listening = ref(false)
let recognition = null

const speechSupported = computed(() => typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window))

const parsedMessages = computed(() => {
  const t = session.value?.transcript
  if (!t) return []
  try {
    const arr = JSON.parse(t)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
})

async function scrollBottom() {
  await nextTick()
  const el = scrollRef.value
  if (el) el.scrollTop = el.scrollHeight
}

watch(parsedMessages, () => scrollBottom(), { deep: true })

async function loadPast() {
  try {
    const { data } = await mockInterviewApi.listSessions()
    past.value = Array.isArray(data) ? data : []
  } catch {
    past.value = []
  }
}

async function start() {
  starting.value = true
  try {
    const { data } = await mockInterviewApi.start()
    session.value = data
    input.value = ''
    ElMessage.success('面试已开始，请阅读第一题并作答')
    await loadPast()
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '开始失败')
  } finally {
    starting.value = false
  }
}

async function sendReply() {
  const text = input.value?.trim()
  if (!text || !session.value?.id) {
    ElMessage.warning('请输入回答')
    return
  }
  replying.value = true
  try {
    const { data } = await mockInterviewApi.reply(session.value.id, text)
    session.value = data
    input.value = ''
    if (data.status === 'COMPLETED') {
      ElMessage.success('已生成面试报告')
    }
    await loadPast()
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '发送失败')
  } finally {
    replying.value = false
  }
}

async function doFinish() {
  if (!session.value?.id) return
  replying.value = true
  try {
    const { data } = await mockInterviewApi.finish(session.value.id)
    session.value = data
    ElMessage.success('已生成面试报告')
    await loadPast()
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '结束失败')
  } finally {
    replying.value = false
  }
}

async function loadSession(id) {
  try {
    const { data } = await mockInterviewApi.getSession(id)
    session.value = data
  } catch {
    ElMessage.error('加载失败')
  }
}

function toggleSpeech() {
  if (!speechSupported.value) return
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!listening.value) {
    recognition = new SR()
    recognition.lang = 'zh-CN'
    recognition.continuous = false
    recognition.interimResults = false
    recognition.onresult = (ev) => {
      const text = ev.results[0][0].transcript
      input.value = (input.value ? input.value + ' ' : '') + text
    }
    recognition.onerror = () => {
      listening.value = false
    }
    recognition.onend = () => {
      listening.value = false
    }
    recognition.start()
    listening.value = true
  } else if (recognition) {
    recognition.stop()
    listening.value = false
  }
}

onMounted(loadPast)
</script>

<style scoped>
.mi-page {
  max-width: 900px;
  margin: 0 auto;
}

.mi-hero {
  margin-bottom: 16px;
}

.mi-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.mi-chat {
  padding: 0;
  overflow: hidden;
  margin-bottom: 16px;
}

.mi-status {
  display: flex;
  gap: 16px;
  padding: 10px 16px;
  font-size: 0.85rem;
  color: var(--cp-muted);
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

.mi-scroll {
  max-height: 420px;
  overflow-y: auto;
  padding: 16px;
  background: #f8fafc;
}

.mi-bubble {
  display: flex;
  margin-bottom: 12px;
}

.mi-bubble.user {
  justify-content: flex-end;
}

.mi-inner {
  max-width: 88%;
  padding: 10px 14px;
  border-radius: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.92rem;
}

.mi-bubble.assistant .mi-inner {
  background: var(--cp-card);
  border: 1px solid var(--cp-border);
}

.mi-bubble.user .mi-inner {
  background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 50%, #fae8ff 100%);
  color: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.08);
}

.muted {
  color: var(--cp-muted);
  font-size: 0.88rem;
}

.mi-composer {
  padding: 12px 16px 16px;
  border-top: 1px solid rgba(148, 163, 184, 0.2);
}

.mi-bar {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}

.hint {
  margin: 8px 0 0;
  font-size: 0.8rem;
  color: var(--cp-muted);
}

.mi-report {
  margin: 16px;
  padding: 16px;
  background: var(--cp-bg-elevated);
  border: 1px solid var(--cp-border);
}

.mi-report h3 {
  margin: 0 0 12px;
  font-size: 1rem;
}

.report-body {
  white-space: pre-wrap;
  line-height: 1.75;
  font-size: 0.92rem;
  color: var(--cp-text);
}

.mi-side {
  padding: 16px;
}

.sub-title {
  margin: 0 0 12px;
  font-size: 0.95rem;
}

.past-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 4px;
  cursor: pointer;
  border-radius: 8px;
  font-size: 0.85rem;
}

.past-row:hover {
  background: var(--cp-primary-soft);
}
</style>
