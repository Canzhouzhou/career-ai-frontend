<template>
  <div class="ai-page page-shell">
    <div class="ai-hero">
      <h1 class="page-title">AI 助手</h1>
      <p class="page-desc">与助手对话；简历请在「简历中心」上传，左侧可查看解析历史。</p>
    </div>

    <div class="ai-layout">
      <aside class="ai-side cp-card">
        <div class="side-head">
          <span class="side-title">解析历史</span>
          <el-button type="primary" plain size="small" @click="loadResumeHistory">刷新</el-button>
        </div>
        <el-scrollbar max-height="calc(100vh - 220px)">
          <div v-if="!historyList.length" class="side-empty">暂无上传记录，请前往「简历中心」上传简历</div>
          <button
            v-for="h in historyList"
            :key="h.id"
            type="button"
            class="hist-item"
            @click="openHistoryDetail(h.id)"
          >
            <span class="hist-name">{{ h.filename || '简历解析' }}</span>
            <span class="hist-time">{{ formatTime(h.createdAt) }}</span>
          </button>
        </el-scrollbar>
      </aside>

      <section class="ai-main cp-card">
        <div ref="scrollRef" class="chat-scroll">
          <div v-for="(m, idx) in messages" :key="idx" :class="['bubble', m.role]">
            <div class="bubble-inner" v-html="m.role === 'user' ? escHtml(m.content) : formatReply(m.content)"></div>
          </div>
          <div v-if="sending" class="bubble assistant">
            <div class="bubble-inner typing">正在思考…</div>
          </div>
        </div>
        <div class="composer">
          <el-input
            v-model="input"
            type="textarea"
            :rows="2"
            resize="none"
            placeholder="输入消息，Enter 发送（Shift+Enter 换行）"
            @keydown.enter.exact.prevent="send"
          />
          <div class="composer-actions">
            <el-button :loading="sending" type="primary" @click="send">发送</el-button>
          </div>
        </div>
      </section>
    </div>

    <el-dialog v-model="histDialog.visible" title="解析记录详情" width="640px" destroy-on-close>
      <pre class="hist-json">{{ histDialog.text }}</pre>
    </el-dialog>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { aiApi } from '@/api/ai'
import { resumeApi } from '@/api/resume'

const messages = ref([{ role: 'assistant', content: '你好，我是职业规划助手。你可以问我求职、简历、面试、行业趋势等问题。' }])
const input = ref('')
const sending = ref(false)
const scrollRef = ref(null)
const historyList = ref([])

const histDialog = ref({ visible: false, text: '' })

async function loadResumeHistory() {
  try {
    const { data } = await resumeApi.meHistory()
    historyList.value = Array.isArray(data) ? data : []
  } catch {
    historyList.value = []
  }
}

async function openHistoryDetail(id) {
  try {
    const { data } = await resumeApi.meHistoryDetail(id)
    histDialog.value.text = JSON.stringify(data?.snapshot ?? data, null, 2)
    histDialog.value.visible = true
  } catch {
    ElMessage.error('加载失败')
  }
}

function formatTime(t) {
  if (!t) return ''
  return String(t).replace('T', ' ').slice(0, 19)
}

async function send() {
  const text = input.value?.trim()
  if (!text || sending.value) return
  sending.value = true
  messages.value.push({ role: 'user', content: text })
  input.value = ''
  await scrollBottom()
  try {
    const historyPayload = messages.value.slice(0, -1).map((m) => ({ role: m.role, content: m.content }))
    const { data } = await aiApi.chat({ message: text, history: historyPayload })
    messages.value.push({ role: 'assistant', content: data?.reply || '（无回复）' })
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '发送失败')
    messages.value.push({ role: 'assistant', content: '请求失败，请稍后重试。' })
  } finally {
    sending.value = false
    await scrollBottom()
  }
}

async function scrollBottom() {
  await nextTick()
  const el = scrollRef.value
  if (el) el.scrollTop = el.scrollHeight
}

watch(messages, () => scrollBottom(), { deep: true })

onMounted(loadResumeHistory)

/* ============ AI 响应格式化 ============ */

function escHtml(s) {
  if (!s) return ''
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function formatReply(content) {
  if (!content) return ''
  // 尝试检测 JSON 格式并转换为可读内容
  const trimmed = content.trim()
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      const obj = JSON.parse(trimmed)
      return fmtObj(obj)
    } catch {
      // 不是有效 JSON，按文本处理
    }
  }
  // 普通文本：保留换行，处理简单的 markdown 标记
  let html = escHtml(trimmed)
  // 标题 ### 
  html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>')
  html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^# (.+)$/gm, '<h2>$1</h2>')
  // 加粗 **text**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  // 列表 - item 或 1. item
  html = html.replace(/^[-*] (.+)$/gm, '<li>$1</li>')
  html = html.replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
  // 换行
  html = html.replace(/\n/g, '<br>')
  return html
}

const KEY_MAP = {
  skills: '技能', hardSkills: '硬技能', softSkills: '软技能',
  education: '学历', experience: '经验', industry: '行业',
  salary: '薪资', location: '地点', responsibilities: '职责',
  qualifications: '任职要求', prospects: '发展前景', competition: '竞争程度',
  suitableFor: '适合人群', score: '评分', level: '等级',
  strengths: '优势', weaknesses: '不足', gaps: '差距',
  recommendations: '建议', risks: '风险',
  studentId: '学生ID', overallScore: '综合评分',
  overallRecommendation: '总体建议', overallRisks: '总体风险',
  skillMatch: '技能匹配', experienceMatch: '经验匹配',
  educationMatch: '学历匹配', competitivenessMatch: '竞争力匹配',
}

function lbl(key) {
  if (KEY_MAP[key]) return KEY_MAP[key]
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())
}

function fmtObj(val) {
  if (val == null) return '<span style="color:var(--cp-muted)">暂无数据</span>'
  if (typeof val === 'string') return escHtml(val)
  if (typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (Array.isArray(val)) {
    if (val.length === 0) return ''
    if (val.every((v) => typeof v === 'string' || typeof v === 'number')) {
      return '<ul style="margin:4px 0;padding-left:16px;list-style:disc">' + val.map((v) => `<li>${escHtml(String(v))}</li>`).join('') + '</ul>'
    }
    return val.map((item, i) => `<div style="margin-top:6px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden"><div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;padding:5px 10px;font-size:0.85rem;font-weight:600">第 ${i + 1} 项</div><div style="padding:8px 10px;background:#fff">${fmtObj(item)}</div></div>`).join('')
  }
  if (typeof val === 'object') {
    return Object.entries(val)
      .map(([k, v]) => {
        const l2 = lbl(k)
        if (v == null) return ''
        if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'object') {
          return `<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:8px;border-left:3px solid #6366f1"><div style="font-weight:700;font-size:0.9rem;color:#4338ca;margin-bottom:4px">${escHtml(l2)}</div>${fmtObj(v)}</div>`
        }
        if (typeof v === 'object' && !Array.isArray(v)) {
          return `<div style="margin-top:8px;padding:8px 10px;background:linear-gradient(135deg,#f8fafc,#f1f5f9);border-radius:8px;border-left:3px solid #6366f1"><div style="font-weight:700;font-size:0.9rem;color:#4338ca;margin-bottom:4px">${escHtml(l2)}</div>${fmtObj(v)}</div>`
        }
        if (Array.isArray(v) && v.length > 0) {
          return `<div style="padding:2px 0"><strong style="color:#475569">${escHtml(l2)}:</strong> <ul style="display:inline;margin:0;padding:0;list-style:none">${v.map((item) => `<li style="display:inline;margin-right:8px">${escHtml(String(item))}</li>`).join('')}</ul></div>`
        }
        return `<div style="padding:2px 0"><strong style="color:#475569">${escHtml(l2)}:</strong> ${fmtObj(v)}</div>`
      })
      .join('')
  }
  return escHtml(String(val))
}
</script>

<style scoped>
.ai-page {
  max-width: 1220px;
}

.ai-hero {
  margin-bottom: 16px;
}

.ai-layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 16px;
  align-items: stretch;
  min-height: calc(100vh - 200px);
}

@media (max-width: 900px) {
  .ai-layout {
    grid-template-columns: 1fr;
  }
  .ai-side {
    max-height: 200px;
  }
}

.ai-side {
  padding: 16px;
}

.side-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.side-title {
  font-weight: 600;
  font-size: 0.95rem;
}

.side-empty {
  color: var(--cp-muted);
  font-size: 0.85rem;
  line-height: 1.5;
}

.hist-item {
  width: 100%;
  text-align: left;
  border: none;
  background: var(--cp-accent-soft);
  border-radius: var(--cp-radius-sm);
  padding: 10px 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.15s ease;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hist-item:hover {
  background: rgba(61, 74, 66, 0.12);
}

.hist-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--cp-text);
}

.hist-time {
  font-size: 0.75rem;
  color: var(--cp-muted);
}

.ai-main {
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  min-height: 480px;
}

.chat-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 22px;
  background: var(--cp-bg-elevated);
}

.bubble {
  display: flex;
  margin-bottom: 14px;
}

.bubble.user {
  justify-content: flex-end;
}

.bubble-inner {
  max-width: 85%;
  padding: 12px 14px;
  border-radius: 14px;
  line-height: 1.65;
  font-size: 0.95rem;
  white-space: pre-wrap;
  word-break: break-word;
}

.bubble.assistant .bubble-inner {
  background: var(--cp-card);
  border: 1px solid var(--cp-border);
  box-shadow: var(--cp-shadow);
}

.bubble.user .bubble-inner {
  background: linear-gradient(135deg, #dbeafe 0%, #e0e7ff 55%, #ede9fe 100%);
  color: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.08);
}

.typing {
  color: var(--cp-muted);
  font-size: 0.9rem;
}

.composer {
  border-top: 1px solid rgba(148, 163, 184, 0.2);
  padding: 12px 16px 16px;
  background: #fff;
}

.composer-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.hist-json {
  margin: 0;
  font-size: 12px;
  max-height: 420px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
