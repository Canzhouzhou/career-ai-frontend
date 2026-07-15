<template>
  <div class="resume-page page-shell">
    <h1 class="page-title">简历中心</h1>
    <p class="page-desc">上传后自动解析并保存到你的账户，无需再填简历 ID。下方可查看每次解析的历史记录。</p>

    <el-row :gutter="16">
      <el-col :xs="24" :md="14">
        <div class="cp-card block">
          <h3 class="block-title">上传简历</h3>
          <el-upload
            drag
            :auto-upload="false"
            :limit="1"
            :on-change="onFile"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">拖拽文件到此处，或<em>点击选择</em></div>
          </el-upload>
          <el-button class="mt" type="primary" :loading="loading.upload" :disabled="!file" @click="doUpload">
            上传并解析
          </el-button>
          <div v-if="lastProfile" class="result-preview cp-card">
            <div class="preview-title">最新解析结果（已保存）</div>
            <div class="resume-display">
              <div v-if="parsedAiResult">
                <!-- 基本信息 -->
                <div class="resume-section" v-if="parsedAiResult.basic_info">
                  <h4 class="section-title">📋 基本信息</h4>
                  <div class="info-grid">
                    <div class="info-item">
                      <span class="label">姓名：</span>
                      <span class="value">{{ parsedAiResult.basic_info.name || '未填写' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">邮箱：</span>
                      <span class="value">{{ parsedAiResult.basic_info.email || '未填写' }}</span>
                    </div>
                    <div class="info-item">
                      <span class="label">电话：</span>
                      <span class="value">{{ parsedAiResult.basic_info.phone || '未填写' }}</span>
                    </div>
                    <div class="info-item" v-if="parsedAiResult.basic_info.job_intention">
                      <span class="label">求职意向：</span>
                      <span class="value">{{ parsedAiResult.basic_info.job_intention.position || '未填写' }}</span>
                    </div>
                  </div>
                </div>

                <!-- 教育背景 -->
                <div class="resume-section" v-if="parsedAiResult.education && parsedAiResult.education.length">
                  <h4 class="section-title">🎓 教育背景</h4>
                  <div class="list-item" v-for="(edu, index) in parsedAiResult.education" :key="index">
                    <div class="item-header">
                      <span class="item-title">{{ edu.school }}</span>
                      <span class="item-time">{{ edu.start_time }} - {{ edu.end_time }}</span>
                    </div>
                    <div class="item-detail">{{ edu.major }} | {{ edu.degree }}</div>
                  </div>
                </div>

                <!-- 工作经验 -->
                <div class="resume-section" v-if="parsedAiResult.work_experience && parsedAiResult.work_experience.length">
                  <h4 class="section-title">💼 工作经验</h4>
                  <div class="list-item" v-for="(work, index) in parsedAiResult.work_experience" :key="index">
                    <div class="item-header">
                      <span class="item-title">{{ work.company }}</span>
                      <span class="item-time">{{ work.start_time }} - {{ work.end_time }}</span>
                    </div>
                    <div class="item-position">{{ work.position }}</div>
                    <div class="item-responsibilities" v-if="work.responsibilities && work.responsibilities.length">
                      <div v-for="(resp, i) in work.responsibilities" :key="i" class="responsibility-item">
                        • {{ resp }}
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 专业技能 -->
                <div class="resume-section" v-if="parsedAiResult.skills">
                  <h4 class="section-title">🛠️ 专业技能</h4>
                  <div class="skills-container">
                    <div v-if="parsedAiResult.skills.professional_skills && parsedAiResult.skills.professional_skills.length" class="skill-group">
                      <span class="skill-label">专业技能：</span>
                      <div class="skill-tags">
                        <span class="skill-tag" v-for="(skill, i) in parsedAiResult.skills.professional_skills" :key="i">
                          {{ skill }}
                        </span>
                      </div>
                    </div>
                    <div v-if="parsedAiResult.skills.technical_skills && parsedAiResult.skills.technical_skills.length" class="skill-group">
                      <span class="skill-label">技术技能：</span>
                      <div class="skill-tags">
                        <span class="skill-tag" v-for="(skill, i) in parsedAiResult.skills.technical_skills" :key="i">
                          {{ skill }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 证书资质 -->
                <div class="resume-section" v-if="parsedAiResult.certificates && parsedAiResult.certificates.length">
                  <h4 class="section-title">📜 证书资质</h4>
                  <div class="certificate-list">
                    <span class="certificate-item" v-for="(cert, i) in parsedAiResult.certificates" :key="i">
                      🏆 {{ cert }}
                    </span>
                  </div>
                </div>

                <!-- 自我评价 -->
                <div class="resume-section" v-if="parsedAiResult.self_evaluation">
                  <h4 class="section-title">💬 自我评价</h4>
                  <div class="self-evaluation">{{ parsedAiResult.self_evaluation }}</div>
                </div>

                <!-- 总结 -->
                <div class="resume-section summary-section" v-if="parsedAiResult.summary">
                  <h4 class="section-title">📊 总结</h4>
                  <div class="summary-text">{{ parsedAiResult.summary }}</div>
                </div>
              </div>
              
              <!-- 如果解析失败，显示原始JSON -->
              <div v-else>
                <pre class="json-pre">{{ previewJson }}</pre>
              </div>
            </div>
          </div>
        </div>

        <div class="cp-card block">
          <h3 class="block-title">快速解析（不落库）</h3>
          <el-upload :auto-upload="false" :limit="1" :on-change="onParseFile">
            <el-button>选择文件</el-button>
          </el-upload>
          <el-button class="mt" :loading="loading.parse" :disabled="!parseFile" @click="doParse">仅解析</el-button>
          <div v-if="parseResult" class="cp-card inner">
            <pre class="json-pre">{{ parseResult }}</pre>
          </div>
        </div>

        <div class="cp-card block">
          <h3 class="block-title">手动录入</h3>
          <el-form label-position="top" class="manual-form">
            <el-form-item label="姓名"><el-input v-model="manual.name" /></el-form-item>
            <el-form-item label="邮箱"><el-input v-model="manual.email" /></el-form-item>
            <el-form-item label="电话"><el-input v-model="manual.phone" /></el-form-item>
            <el-form-item label="教育背景"><el-input v-model="manual.education" type="textarea" :rows="2" /></el-form-item>
            <el-form-item label="工作经历"><el-input v-model="manual.experience" type="textarea" :rows="3" /></el-form-item>
            <el-form-item label="技能"><el-input v-model="manual.skills" type="textarea" :rows="2" /></el-form-item>
            <el-button type="primary" :loading="loading.manual" @click="doManual">保存到档案</el-button>
          </el-form>
        </div>

        <div class="cp-card block">
          <h3 class="block-title">分析与优化</h3>
          <el-button :loading="loading.analyze" @click="doAnalyze">能力分析</el-button>
          <el-button :loading="loading.validate" @click="doValidate">完整性校验</el-button>
          <el-button :loading="loading.optimize" @click="doOptimize">优化建议</el-button>
          <div class="cp-card inner mt">
            <div class="pre-wrap">{{ aiText }}</div>
          </div>
        </div>
      </el-col>

      <el-col :xs="24" :md="10">
        <div class="cp-card block history-card">
          <h3 class="block-title">解析历史</h3>
          <el-button text type="primary" size="small" class="hist-refresh" @click="loadHistory">刷新</el-button>
          <el-scrollbar max-height="520px">
            <div v-if="!history.length" class="muted">上传解析过简历后，将在此显示历史记录。</div>
            <div
              v-for="h in history"
              :key="h.id"
              class="hist-row"
              @click="openHistory(h.id)"
            >
              <div class="hist-t">{{ h.filename || '简历解析' }}</div>
              <div class="hist-d">{{ formatTime(h.createdAt) }}</div>
            </div>
          </el-scrollbar>
        </div>
      </el-col>
    </el-row>

    <el-dialog v-model="histDlg" title="历史解析详情" width="760px" destroy-on-close>
      <div class="resume-display">
        <div v-if="parsedHistResult">
          <!-- 基本信息 -->
          <div class="resume-section" v-if="parsedHistResult.basic_info">
            <h4 class="section-title">📋 基本信息</h4>
            <div class="info-grid">
              <div class="info-item">
                <span class="label">姓名：</span>
                <span class="value">{{ parsedHistResult.basic_info.name || '未填写' }}</span>
              </div>
              <div class="info-item">
                <span class="label">邮箱：</span>
                <span class="value">{{ parsedHistResult.basic_info.email || '未填写' }}</span>
              </div>
              <div class="info-item">
                <span class="label">电话：</span>
                <span class="value">{{ parsedHistResult.basic_info.phone || '未填写' }}</span>
              </div>
              <div class="info-item" v-if="parsedHistResult.basic_info.job_intention">
                <span class="label">求职意向：</span>
                <span class="value">{{ parsedHistResult.basic_info.job_intention.position || '未填写' }}</span>
              </div>
            </div>
          </div>

          <!-- 教育背景 -->
          <div class="resume-section" v-if="parsedHistResult.education && parsedHistResult.education.length">
            <h4 class="section-title">🎓 教育背景</h4>
            <div class="list-item" v-for="(edu, index) in parsedHistResult.education" :key="index">
              <div class="item-header">
                <span class="item-title">{{ edu.school }}</span>
                <span class="item-time">{{ edu.start_time }} - {{ edu.end_time }}</span>
              </div>
              <div class="item-detail">{{ edu.major }} | {{ edu.degree }}</div>
            </div>
          </div>

          <!-- 工作经验 -->
          <div class="resume-section" v-if="parsedHistResult.work_experience && parsedHistResult.work_experience.length">
            <h4 class="section-title">💼 工作经验</h4>
            <div class="list-item" v-for="(work, index) in parsedHistResult.work_experience" :key="index">
              <div class="item-header">
                <span class="item-title">{{ work.company }}</span>
                <span class="item-time">{{ work.start_time }} - {{ work.end_time }}</span>
              </div>
              <div class="item-position">{{ work.position }}</div>
              <div class="item-responsibilities" v-if="work.responsibilities && work.responsibilities.length">
                <div v-for="(resp, i) in work.responsibilities" :key="i" class="responsibility-item">
                  • {{ resp }}
                </div>
              </div>
            </div>
          </div>

          <!-- 专业技能 -->
          <div class="resume-section" v-if="parsedHistResult.skills">
            <h4 class="section-title">🛠️ 专业技能</h4>
            <div class="skills-container">
              <div v-if="parsedHistResult.skills.professional_skills && parsedHistResult.skills.professional_skills.length" class="skill-group">
                <span class="skill-label">专业技能：</span>
                <div class="skill-tags">
                  <span class="skill-tag" v-for="(skill, i) in parsedHistResult.skills.professional_skills" :key="i">
                    {{ skill }}
                  </span>
                </div>
              </div>
              <div v-if="parsedHistResult.skills.technical_skills && parsedHistResult.skills.technical_skills.length" class="skill-group">
                <span class="skill-label">技术技能：</span>
                <div class="skill-tags">
                  <span class="skill-tag" v-for="(skill, i) in parsedHistResult.skills.technical_skills" :key="i">
                    {{ skill }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 证书资质 -->
          <div class="resume-section" v-if="parsedHistResult.certificates && parsedHistResult.certificates.length">
            <h4 class="section-title">📜 证书资质</h4>
            <div class="certificate-list">
              <span class="certificate-item" v-for="(cert, i) in parsedHistResult.certificates" :key="i">
                🏆 {{ cert }}
              </span>
            </div>
          </div>

          <!-- 自我评价 -->
          <div class="resume-section" v-if="parsedHistResult.self_evaluation">
            <h4 class="section-title">💬 自我评价</h4>
            <div class="self-evaluation">{{ parsedHistResult.self_evaluation }}</div>
          </div>

          <!-- 总结 -->
          <div class="resume-section summary-section" v-if="parsedHistResult.summary">
            <h4 class="section-title">📊 总结</h4>
            <div class="summary-text">{{ parsedHistResult.summary }}</div>
          </div>
        </div>
        <el-empty v-else description="该历史记录暂无可读结构化内容" />
      </div>

      <el-collapse class="hist-raw-collapse">
        <el-collapse-item name="raw" title="查看原始 JSON">
          <pre class="json-pre dlg">{{ histDetail }}</pre>
        </el-collapse-item>
      </el-collapse>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { resumeApi } from '@/api/resume'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const uid = computed(() => auth.userInfo?.userId || '')

const file = ref(null)
const parseFile = ref(null)
const parseResult = ref('')
const lastProfile = ref(null)
const history = ref([])
const histDlg = ref(false)
const histDetail = ref('')

const manual = reactive({
  name: '',
  email: '',
  phone: '',
  education: '',
  experience: '',
  skills: '',
  inputType: 'MANUAL',
  content: '',
  category: 'RESUME',
})

const loading = reactive({
  upload: false,
  parse: false,
  manual: false,
  analyze: false,
  validate: false,
  optimize: false,
})

const aiText = ref('')

const previewJson = computed(() => {
  if (!lastProfile.value) return ''
  try {
    return JSON.stringify(lastProfile.value, null, 2)
  } catch {
    return String(lastProfile.value)
  }
})

const parsedAiResult = computed(() => {
  return extractReadableResult(lastProfile.value)
})

const histParsedObj = ref(null)

const parsedHistResult = computed(() => {
  return extractReadableResult(histParsedObj.value)
})

function safeJsonParse(input) {
  if (!input) return null
  if (typeof input === 'object') return input
  if (typeof input !== 'string') return null
  try {
    return JSON.parse(input)
  } catch {
    return null
  }
}

function extractReadableResult(payload) {
  if (!payload) return null

  // payload 本身可能就是 JSON 字符串
  if (typeof payload === 'string') {
    const parsedPayload = safeJsonParse(payload)
    if (parsedPayload) return extractReadableResult(parsedPayload)
    return null
  }

  // 常见结构：{ rawData: { aiResult: "{...}" } }
  const aiResult = payload?.rawData?.aiResult
  const parsedAi = safeJsonParse(aiResult)
  if (parsedAi && typeof parsedAi === 'object') return parsedAi

  // 历史记录常见结构：{ aiResult: "{...}", content: "...", filename: "..." }
  const parsedRootAi = safeJsonParse(payload?.aiResult)
  if (parsedRootAi && typeof parsedRootAi === 'object') return parsedRootAi

  // 历史快照可能直接是结构化对象
  if (payload.basic_info || payload.education || payload.work_experience || payload.skills) {
    return payload
  }

  // 一些返回会把结构化内容放在 snapshot / data 字段
  const fromSnapshot = safeJsonParse(payload.snapshot)
  if (fromSnapshot) {
    const nested = extractReadableResult(fromSnapshot)
    if (nested) return nested
  }
  const fromData = safeJsonParse(payload.data)
  if (fromData) {
    const nested = extractReadableResult(fromData)
    if (nested) return nested
  }

  return null
}

function onFile(upload) {
  file.value = upload.raw
}
function onParseFile(upload) {
  parseFile.value = upload.raw
}

async function loadHistory() {
  try {
    const { data } = await resumeApi.meHistory()
    history.value = Array.isArray(data) ? data : []
  } catch {
    history.value = []
  }
}

async function loadProfile() {
  try {
    const { data } = await resumeApi.me()
    lastProfile.value = data
  } catch {
    lastProfile.value = null
  }
}

async function doUpload() {
  if (!file.value) {
    ElMessage.warning('请选择文件')
    return
  }
  loading.upload = true
  try {
    const { data } = await resumeApi.meUpload(file.value)
    lastProfile.value = data
    ElMessage.success('上传并解析成功')
    file.value = null
    await Promise.all([loadHistory(), loadProfile()])
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '上传失败')
  } finally {
    loading.upload = false
  }
}

async function doParse() {
  if (!parseFile.value) return
  loading.parse = true
  parseResult.value = ''
  try {
    const { data } = await resumeApi.parse(parseFile.value)
    parseResult.value = JSON.stringify(data, null, 2)
  } finally {
    loading.parse = false
  }
}

async function doManual() {
  if (!uid.value) {
    ElMessage.warning('请先登录')
    return
  }
  loading.manual = true
  try {
    await resumeApi.meManualInput({ ...manual })
    ElMessage.success('已保存')
    await loadProfile()
  } finally {
    loading.manual = false
  }
}

async function doAnalyze() {
  if (!uid.value) return ElMessage.warning('请先登录')
  loading.analyze = true
  try {
    const { data } = await resumeApi.meAnalyze()
    aiText.value = JSON.stringify(data, null, 2)
  } finally {
    loading.analyze = false
  }
}

async function doValidate() {
  if (!uid.value) return ElMessage.warning('请先登录')
  loading.validate = true
  try {
    const { data } = await resumeApi.meValidate()
    aiText.value = JSON.stringify(data, null, 2)
  } finally {
    loading.validate = false
  }
}

async function doOptimize() {
  if (!uid.value) return ElMessage.warning('请先登录')
  loading.optimize = true
  try {
    const { data } = await resumeApi.meOptimize()
    aiText.value = data
  } finally {
    loading.optimize = false
  }
}

function formatTime(t) {
  if (!t) return ''
  return String(t).replace('T', ' ').slice(0, 19)
}

async function openHistory(id) {
  try {
    const { data } = await resumeApi.meHistoryDetail(id)
    const snapshot = data?.snapshot ?? data
    const parsedSnapshot = safeJsonParse(snapshot) || snapshot
    histParsedObj.value = parsedSnapshot
    histDetail.value = typeof parsedSnapshot === 'string'
      ? parsedSnapshot
      : JSON.stringify(parsedSnapshot, null, 2)
    histDlg.value = true
  } catch {
    ElMessage.error('加载失败')
  }
}

onMounted(async () => {
  await Promise.all([loadProfile(), loadHistory()])
})
</script>

<style scoped>
.resume-page {
  max-width: 1220px;
}

.block {
  margin-bottom: 16px;
}

.block-title {
  margin: 0 0 14px;
  font-size: 1rem;
  font-weight: 600;
}

.mt {
  margin-top: 12px;
}

.inner {
  margin-top: 12px;
  padding: 12px;
}

.result-preview {
  margin-top: 16px;
  padding: 12px;
  background: var(--cp-bg-elevated);
}

.preview-title {
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--cp-muted);
}

.manual-form {
  max-width: 640px;
}

.json-pre {
  font-size: 12px;
  max-height: 360px;
  overflow: auto;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.json-pre.dlg {
  max-height: 480px;
}

/* 简历显示样式 */
.resume-display {
  margin-top: 12px;
}

.resume-section {
  margin-bottom: 20px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  border-left: 3px solid var(--el-color-primary);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  align-items: center;
}

.info-item .label {
  font-weight: 500;
  color: #666;
  min-width: 80px;
}

.info-item .value {
  color: #333;
  font-weight: 400;
}

.list-item {
  padding: 12px;
  margin-bottom: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.item-title {
  font-weight: 600;
  font-size: 15px;
  color: #333;
}

.item-time {
  font-size: 13px;
  color: #999;
}

.item-detail {
  color: #666;
  font-size: 14px;
  margin-bottom: 4px;
}

.item-position {
  color: #1890ff;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
}

.item-responsibilities {
  margin-top: 8px;
}

.responsibility-item {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 4px;
}

.skills-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.skill-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.skill-label {
  font-weight: 500;
  color: #666;
  margin-right: 8px;
}

.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-tag {
  display: inline-block;
  padding: 4px 12px;
  background: #e6f7ff;
  color: #1890ff;
  border-radius: 4px;
  font-size: 13px;
}

.certificate-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.certificate-item {
  display: inline-block;
  padding: 6px 12px;
  background: #fff7e6;
  color: #fa8c16;
  border-radius: 4px;
  font-size: 13px;
}

.self-evaluation {
  padding: 12px;
  background: #f0f2f5;
  border-radius: 6px;
  color: #666;
  line-height: 1.6;
}

.summary-section {
  background: rgba(24, 144, 255, 0.05);
  border-left-color: #1890ff;
}

.summary-text {
  font-size: 15px;
  color: #333;
  line-height: 1.6;
  font-weight: 500;
}

.history-card {
  position: relative;
  padding-top: 40px;
}

.hist-refresh {
  position: absolute;
  top: 16px;
  right: 16px;
}

.hist-row {
  padding: 12px 10px;
  border-radius: var(--cp-radius-sm);
  margin-bottom: 8px;
  cursor: pointer;
  background: var(--cp-accent-soft);
  transition: background 0.15s ease;
}

.hist-row:hover {
  background: rgba(61, 74, 66, 0.14);
}

.hist-t {
  font-weight: 600;
  font-size: 0.9rem;
}

.hist-d {
  font-size: 0.78rem;
  color: var(--cp-muted);
  margin-top: 4px;
}

.muted {
  color: var(--cp-muted);
  font-size: 0.9rem;
}
</style>
