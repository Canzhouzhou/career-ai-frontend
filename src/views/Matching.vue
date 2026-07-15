<template>
  <div class="match-page page-shell">
    <h1 class="page-title">人岗匹配</h1>
    <p class="page-desc">基于当前账号档案与岗位画像的四维匹配分析；推荐列表按匹配度生成。</p>

    <section class="profile-hero cp-card lift" aria-label="我的求职画像">
      <div class="profile-hero__blobs" aria-hidden="true">
        <span class="ph-blob ph-blob--a" />
        <span class="ph-blob ph-blob--b" />
      </div>
      <div class="profile-hero__head">
        <div class="profile-hero__title-row">
          <el-icon class="profile-hero__icon"><User /></el-icon>
          <h2 class="profile-hero__title">我的求职画像</h2>
          <el-tag v-if="snapshot?.completenessPct != null" type="info" effect="plain" round size="small">
            档案完整度 {{ snapshot.completenessPct }}%
          </el-tag>
          <el-button link type="primary" :loading="profile.loading" @click="loadMyProfile">刷新</el-button>
        </div>
        <p class="profile-hero__sub">匹配分析将结合下方档案与所选岗位进行对比。</p>
      </div>
      <el-skeleton :loading="profile.loading" animated class="profile-skeleton">
        <template #template>
          <el-skeleton-item variant="h3" style="width: 40%" />
          <el-skeleton-item variant="text" style="width: 80%" />
          <el-skeleton-item variant="text" style="width: 60%" />
        </template>
        <template #default>
          <div v-if="snapshot && snapshot.hasResume" class="profile-hero__body">
            <div class="profile-hero__identity">
              <div class="profile-avatar" :title="snapshot.displayName || '我'">
                {{ avatarLetter }}
              </div>
              <div class="profile-hero__who">
                <div class="profile-name">{{ snapshot.displayName || '求职者' }}</div>
                <div class="profile-meta-line">
                  <span v-if="snapshot.major" class="meta-pill">
                    <el-icon><Reading /></el-icon>{{ snapshot.major }}
                  </span>
                  <span v-if="snapshot.degree" class="meta-pill">{{ snapshot.degree }}</span>
                  <span v-if="snapshot.grade" class="meta-pill">{{ snapshot.grade }}</span>
                  <span v-if="snapshot.school" class="meta-pill meta-pill--muted">{{ snapshot.school }}</span>
                </div>
                <div v-if="snapshot.email || snapshot.phone" class="profile-contact">
                  <span v-if="snapshot.email">{{ snapshot.email }}</span>
                  <span v-if="snapshot.email && snapshot.phone" class="dot">·</span>
                  <span v-if="snapshot.phone">{{ snapshot.phone }}</span>
                </div>
              </div>
            </div>

            <div v-if="snapshot.skillTags.length" class="profile-skills">
              <span class="skills-label">
                <el-icon><Cpu /></el-icon>
                技能与标签
              </span>
              <div class="skills-wrap">
                <el-tag
                  v-for="(s, i) in snapshot.skillTags"
                  :key="i"
                  effect="light"
                  round
                  class="skill-chip"
                >
                  {{ s }}
                </el-tag>
              </div>
            </div>
            <p v-if="snapshot.selfIntro" class="profile-intro">{{ snapshot.selfIntro }}</p>
          </div>
          <div v-else class="profile-empty">
            <el-icon class="profile-empty__icon"><Document /></el-icon>
            <p class="profile-empty__text">尚未形成可匹配的简历档案，请先在简历中心上传并解析简历。</p>
            <router-link to="/resume">
              <el-button type="primary">前往简历中心</el-button>
            </router-link>
          </div>
        </template>
      </el-skeleton>
    </section>

    <section class="cp-card profile-mode-card" aria-label="画像输入模式">
      <div class="profile-mode-head">
        <div class="profile-mode-title">
          <el-icon><Cpu /></el-icon>
          <span>画像输入模式（匹配 / 推荐共用）</span>
        </div>
        <el-switch
          v-model="analyze.useFrontProfile"
          inline-prompt
          active-text="前端画像直算"
          inactive-text="后端读取简历"
        />
      </div>
      <p class="profile-mode-desc">
        开启后，匹配分析与岗位推荐都会使用你在前端维护的自定义画像；关闭后统一使用后端简历档案。
      </p>
      <div v-if="analyze.useFrontProfile" class="profile-mode-tools">
        <el-radio-group v-model="profileEditor.mode" size="small">
          <el-radio-button label="json">JSON画像</el-radio-button>
          <el-radio-button label="resumeText">简历文本</el-radio-button>
        </el-radio-group>
        <el-button type="primary" plain @click="profileEditor.open = true">编辑自定义人物画像</el-button>
        <el-button @click="resetProfileEditor">重置模板</el-button>
      </div>
    </section>

    <el-row :gutter="20">
      <el-col :xs="24" :lg="10">
        <div class="cp-card block">
          <h3 class="block-title">单次匹配</h3>
          <el-form label-position="top">
            <el-form-item label="选择岗位">
              <el-select
                v-model="selectedJobId"
                filterable
                remote
                reserve-keyword
                clearable
                placeholder="请选择要分析的岗位"
                style="width: 100%"
                :loading="jobsLoading"
                :remote-method="searchJobs"
                @visible-change="onJobSelectVisibleChange"
              >
                <el-option
                  v-for="row in jobs"
                  :key="jobProfileId(row)"
                  :label="formatJobOptionLabel(row)"
                  :value="jobProfileId(row)"
                />
              </el-select>
            </el-form-item>
            <div class="analyze-actions">
              <el-button type="primary" :loading="analyze.loading && analyze.mode==='fast'" @click="runAnalyze('fast')">
                快速匹配
              </el-button>
              <el-button type="warning" plain :loading="analyze.loading && analyze.mode==='enhanced'" @click="runAnalyze('enhanced')">
                高效匹配
              </el-button>
            </div>
            <p class="analyze-tip">说明：高效匹配会进行多轮评审，结果质量更高但耗时可能更长。</p>
          </el-form>
        </div>

        <div class="cp-card block">
          <h3 class="block-title">岗位推荐</h3>
          <el-form label-position="top">
            <el-form-item label="返回条数">
              <el-input-number v-model="rec.limit" :min="1" :max="50" />
            </el-form-item>
            <el-button type="primary" :loading="rec.loading" @click="runRecommend">获取推荐</el-button>
          </el-form>
        </div>
      </el-col>
      <el-col :xs="24" :lg="14">
        <div class="cp-card result-panel">
          <h3 class="block-title">匹配结果</h3>
          <div v-if="analyze.result" class="match-summary">
            <div class="score-ring">
              <span class="num">{{ analyze.result.overallScore ?? '—' }}</span>
              <span class="lbl">综合得分</span>
            </div>
            <p class="rec-text">{{ analyze.result.overallRecommendation }}</p>
          </div>
          
          <!-- 人岗匹配度雷达图 -->
          <div v-if="analyze.result" class="chart-container">
            <h4 class="sub-title">能力匹配雷达图</h4>
            <VChart class="matching-radar" :option="matchingRadarOption" autoresize />
          </div>
          <el-collapse v-if="analyze.result">
            <el-collapse-item title="技能匹配" name="1">
              <dim-block :d="analyze.result.skillMatch" />
            </el-collapse-item>
            <el-collapse-item title="经验匹配" name="2">
              <dim-block :d="analyze.result.experienceMatch" />
            </el-collapse-item>
            <el-collapse-item title="教育匹配" name="3">
              <dim-block :d="analyze.result.educationMatch" />
            </el-collapse-item>
            <el-collapse-item title="竞争力匹配" name="4">
              <dim-block :d="analyze.result.competitivenessMatch" />
            </el-collapse-item>
            <el-collapse-item title="地点匹配" name="5">
              <dim-block :d="analyze.result.locationMatch" />
            </el-collapse-item>
            <el-collapse-item title="薪资匹配" name="6">
              <dim-block :d="analyze.result.salaryMatch" />
            </el-collapse-item>
          </el-collapse>
          <div v-else-if="!analyze.loading" class="empty-hint">请选择岗位后点击「分析匹配」</div>

          <template v-if="rec.list.length">
            <h4 class="sub-title">推荐岗位</h4>
            <el-table :data="rec.list" size="small" max-height="320" @row-click="openRecommendDetail">
              <el-table-column label="职位" min-width="140">
                <template #default="{ row }">
                  {{ row.job?.title || row.title || '—' }}
                </template>
              </el-table-column>
              <el-table-column label="行业" min-width="100">
                <template #default="{ row }">{{ row.job?.industry || row.industry || '—' }}</template>
              </el-table-column>
              <el-table-column label="公司" min-width="120">
                <template #default="{ row }">{{ row.job?.companyName || '—' }}</template>
              </el-table-column>
              <el-table-column label="薪资" min-width="100">
                <template #default="{ row }">{{ row.job?.salaryRange || '—' }}</template>
              </el-table-column>
              <el-table-column label="操作" width="140" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click.stop="openRecommendDetail(row)">查看详情</el-button>
                  <el-button link @click.stop="openRecommendProfile(row)">查看画像</el-button>
                </template>
              </el-table-column>
            </el-table>
          </template>
        </div>
      </el-col>
    </el-row>

    <el-drawer v-model="recDetail.open" :title="recDetail.title" size="min(520px, 92vw)" destroy-on-close>
      <template v-if="recDetail.row">
        <div class="detail-block">
          <h4>基本信息</h4>
          <p><strong>职位</strong>：{{ recDetail.row.job?.title || recDetail.row.title || '—' }}</p>
          <p><strong>公司</strong>：{{ recDetail.row.job?.companyName || '—' }}</p>
          <p><strong>行业</strong>：{{ recDetail.row.job?.industry || recDetail.row.industry || '—' }}</p>
          <p><strong>地点</strong>：{{ recDetail.row.job?.location || '—' }}</p>
          <p><strong>薪资</strong>：{{ recDetail.row.job?.salaryRange || '—' }}</p>
        </div>
        <div class="detail-block">
          <h4>职位描述</h4>
          <div class="detail-text">{{ formatPlainText(recDetail.row.job?.description || recDetail.row.description) || '—' }}</div>
        </div>
        <div class="detail-block">
          <h4>任职要求</h4>
          <div class="detail-text">{{ formatPlainText(recDetail.row.job?.requirements) || '—' }}</div>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="recProfile.open" title="岗位画像" width="760px" destroy-on-close>
      <div v-if="recProfile.loading" class="empty-hint">加载中...</div>
      <div v-else-if="recProfile.data" class="profile-container">
        <div class="profile-header">
          <h2 class="profile-title">{{ recProfile.data.jobTitle || recProfile.data.title || '未知岗位' }}</h2>
          <div class="profile-tags">
            <el-tag v-if="recProfile.data.industry" type="info" effect="plain">{{ recProfile.data.industry }}</el-tag>
            <el-tag v-if="recProfile.data.location" type="info" effect="plain">{{ recProfile.data.location }}</el-tag>
          </div>
        </div>

        <div class="profile-summary">
          <div v-if="recProfile.data.salary" class="summary-item salary">
            <span class="summary-label">薪资范围</span>
            <span class="summary-value">{{ formatSalary(recProfile.data.salary) }}</span>
          </div>
          <div v-if="recProfile.data.experience" class="summary-item">
            <span class="summary-label">经验要求</span>
            <span class="summary-value">{{ formatExperience(recProfile.data.experience) }}</span>
          </div>
          <div v-if="recProfile.data.education" class="summary-item">
            <span class="summary-label">学历要求</span>
            <span class="summary-value">{{ formatEducation(recProfile.data.education) }}</span>
          </div>
        </div>

        <div v-if="hasSkills(recProfile.data.skills)" class="profile-section">
          <h3 class="section-title">技能要求</h3>
          <div class="skills-wrap">
            <el-tag v-for="s in recProfile.data.skills?.hardSkills || []" :key="`h-${s}`" type="primary" effect="light">{{ s }}</el-tag>
            <el-tag v-for="s in recProfile.data.skills?.softSkills || []" :key="`s-${s}`" type="success" effect="light">{{ s }}</el-tag>
          </div>
        </div>

        <div v-if="recProfile.data.responsibilities?.length" class="profile-section">
          <h3 class="section-title">工作职责</h3>
          <ul class="item-list">
            <li v-for="(item, idx) in recProfile.data.responsibilities" :key="idx">{{ item }}</li>
          </ul>
        </div>
        <div v-if="recProfile.data.qualifications?.length" class="profile-section">
          <h3 class="section-title">任职要求</h3>
          <ul class="item-list">
            <li v-for="(item, idx) in recProfile.data.qualifications" :key="idx">{{ item }}</li>
          </ul>
        </div>
      </div>
      <div v-else class="empty-hint">{{ recProfile.error || '暂无岗位画像' }}</div>
    </el-dialog>

    <el-dialog v-model="profileEditor.open" title="自定义人物画像" width="760px" destroy-on-close>
      <el-radio-group v-model="profileEditor.mode" style="margin-bottom: 10px">
        <el-radio-button label="json">JSON画像</el-radio-button>
        <el-radio-button label="resumeText">简历文本</el-radio-button>
      </el-radio-group>
      <el-input
        v-if="profileEditor.mode === 'json'"
        v-model="profileEditor.text"
        type="textarea"
        :rows="18"
        placeholder='请输入人物画像 JSON，例如 {"skills":{"hardSkills":["Java"]}}'
      />
      <el-input
        v-else
        v-model="profileEditor.resumeText"
        type="textarea"
        :rows="18"
        placeholder="请输入或粘贴简历原文（如：姓名、求职意向、期望城市、期望薪资、教育背景、专业技能）"
      />
      <template #footer>
        <el-button @click="resetProfileEditor">重置模板</el-button>
        <el-button type="primary" @click="saveProfileEditor">保存并使用</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { User, Reading, Cpu, Document } from '@element-plus/icons-vue'
import { matchingApi } from '@/api/matching'
import { resumeApi } from '@/api/resume'
import { jobsApi } from '@/api/jobs'
import DimBlock from '@/components/DimBlock.vue'
import { formatJobOptionLabel, jobProfileId, useJobList } from '@/composables/useJobList'
import { useAuthStore } from '@/stores/auth'
import { use } from 'echarts/core'
import * as echarts from 'echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { RadarChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, RadarChart, TooltipComponent, LegendComponent, GridComponent])

const auth = useAuthStore()
const { jobs, loading: jobsLoading, load: loadJobs, search: searchJobs } = useJobList()
const selectedJobId = ref(undefined)

const analyze = reactive({
  loading: false,
  mode: 'fast',
  useFrontProfile: true,
  result: null,
})

const rec = reactive({
  limit: 10,
  loading: false,
  list: [],
})

const recDetail = reactive({
  open: false,
  row: null,
  title: '岗位详情',
})

const recProfile = reactive({
  open: false,
  loading: false,
  data: null,
  error: '',
})

const profile = reactive({
  loading: false,
  raw: null,
})

const profileEditor = reactive({
  open: false,
  mode: 'json',
  text: '',
  resumeText: '',
  profile: null,
})

onMounted(async () => {
  resetProfileEditor()
  await Promise.all([loadJobs(), loadMyProfile()])
})

function onJobSelectVisibleChange(visible) {
  if (visible && !jobs.value.length) {
    loadJobs()
  }
}

async function runAnalyze(mode = 'fast') {
  if (selectedJobId.value == null || selectedJobId.value === '') {
    ElMessage.warning('请选择岗位')
    return
  }
  const jid = Number(selectedJobId.value)
  if (Number.isNaN(jid)) {
    ElMessage.warning('岗位选择无效')
    return
  }
  analyze.loading = true
  analyze.mode = mode
  analyze.result = null
  try {
    if (analyze.useFrontProfile && profileEditor.mode === 'json' && !profileEditor.profile) {
      throw new Error('请先编辑并保存自定义人物画像')
    }
    if (analyze.useFrontProfile && profileEditor.mode === 'resumeText' && !profileEditor.resumeText.trim()) {
      throw new Error('请先输入简历文本')
    }
    const useFrontProfile = analyze.useFrontProfile
    const profilePayload = profileEditor.mode === 'resumeText'
      ? profileEditor.resumeText
      : profileEditor.profile
    const { data } = useFrontProfile
      ? (mode === 'enhanced'
        ? await matchingApi.myAnalyzeByProfileEnhanced(jid, profilePayload)
        : await matchingApi.myAnalyzeByProfile(jid, profilePayload))
      : (mode === 'enhanced'
        ? await matchingApi.myAnalyzeEnhanced(jid)
        : await matchingApi.myAnalyze(jid))
    analyze.result = data
    if (useFrontProfile) {
      ElMessage.success('前端画像直算完成')
    } else if (mode === 'enhanced') {
      ElMessage.success('高效匹配完成')
    }
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '匹配失败')
  } finally {
    analyze.loading = false
  }
}

function defaultProfileTemplate() {
  return {
    skills: {
      hardSkills: ['Java', 'Spring Boot'],
      softSkills: ['沟通协作', '学习能力'],
    },
    education: {
      degree: '本科',
      major: '计算机科学与技术',
    },
    experience: {
      minYears: 0,
      maxYears: 2,
      level: '初级',
    },
    industry: '互联网',
    salary: {
      min: 8,
      max: 15,
      currency: 'CNY',
      period: 'month',
    },
    location: '淄博-张店区',
  }
}

function resetProfileEditor() {
  const tpl = defaultProfileTemplate()
  profileEditor.mode = 'json'
  profileEditor.text = JSON.stringify(tpl, null, 2)
  profileEditor.resumeText = `姓名：张测试
求职意向：Java 后端开发
期望城市：北京
期望薪资：10K-15K
教育背景：某某大学 计算机科学与技术 本科
专业技能：Java、Spring Boot、MySQL、Redis、Git
自我评价：学习主动，沟通协作良好`
  profileEditor.profile = tpl
}

function saveProfileEditor() {
  try {
    if (profileEditor.mode === 'resumeText') {
      if (!profileEditor.resumeText.trim()) {
        throw new Error('简历文本不能为空')
      }
      profileEditor.profile = null
      profileEditor.open = false
      ElMessage.success('简历文本已保存')
      return
    }
    const parsed = JSON.parse(profileEditor.text || '{}')
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('人物画像必须是 JSON 对象')
    }
    profileEditor.profile = parsed
    profileEditor.open = false
    ElMessage.success('自定义人物画像已保存')
  } catch (e) {
    ElMessage.error(`人物画像 JSON 格式错误：${e.message}`)
  }
}

async function runRecommend() {
  rec.loading = true
  rec.list = []
  try {
    const useFrontProfile = analyze.useFrontProfile
    if (useFrontProfile && profileEditor.mode === 'json' && !profileEditor.profile) {
      throw new Error('请先编辑并保存自定义人物画像')
    }
    if (useFrontProfile && profileEditor.mode === 'resumeText' && !profileEditor.resumeText.trim()) {
      throw new Error('请先输入简历文本')
    }
    const profilePayload = profileEditor.mode === 'resumeText'
      ? profileEditor.resumeText
      : profileEditor.profile
    const { data } = useFrontProfile
      ? await matchingApi.myRecommendByProfile(rec.limit, profilePayload)
      : await matchingApi.myRecommend(rec.limit)
    rec.list = data || []
  } catch (e) {
    console.warn('获取推荐失败:', e)
    ElMessage.error(e?.response?.data?.message || '获取推荐失败')
    rec.list = []
  } finally {
    rec.loading = false
  }
}

function openRecommendDetail(row) {
  if (!row) return
  recDetail.row = row
  recDetail.title = row.job?.title || row.title || '岗位详情'
  recDetail.open = true
}

async function openRecommendProfile(row) {
  if (!row?.id) {
    ElMessage.warning('岗位ID不存在')
    return
  }
  recProfile.open = true
  recProfile.loading = true
  recProfile.data = null
  recProfile.error = ''
  try {
    const { data } = await jobsApi.profile(row.id)
    recProfile.data = data || null
  } catch (e) {
    recProfile.error = '加载岗位画像失败'
  } finally {
    recProfile.loading = false
  }
}

function formatPlainText(text) {
  if (text == null) return ''
  return String(text)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function formatSalary(salary) {
  if (!salary) return '—'
  const min = salary.min || 0
  const max = salary.max || 0
  const unit = salary.period === 'year' ? '万/年' : 'K/月'
  if (min && max) return `${min}-${max}${unit}`
  return min ? `${min}${unit}` : '面议'
}

function formatExperience(exp) {
  if (!exp) return '不限'
  const parts = []
  if (exp.minYears || exp.maxYears) {
    if (exp.minYears && exp.maxYears) parts.push(`${exp.minYears}-${exp.maxYears}年`)
    else if (exp.minYears) parts.push(`${exp.minYears}年以上`)
    else if (exp.maxYears) parts.push(`${exp.maxYears}年以内`)
  }
  if (exp.level) parts.push(exp.level)
  return parts.join(' · ') || '不限'
}

function formatEducation(edu) {
  if (!edu) return '不限'
  const parts = []
  if (edu.degree) parts.push(edu.degree)
  if (edu.major) parts.push(edu.major)
  return parts.join(' · ') || '不限'
}

function hasSkills(skills) {
  return !!(skills && (skills.hardSkills?.length || skills.softSkills?.length))
}

async function loadMyProfile() {
  profile.loading = true
  try {
    const { data } = await withTimeout(resumeApi.me(), 3000, '/api/resumes/me 请求超时')
    profile.raw = data || await loadProfileFromLatestHistory()
  } catch (e) {
    console.warn('加载人物画像失败:', e)
    profile.raw = await loadProfileFromLatestHistory()
  } finally {
    profile.loading = false
    if (!profileEditor.profile && profile.raw?.profileJson) {
      profileEditor.profile = profile.raw.profileJson
      profileEditor.text = JSON.stringify(profile.raw.profileJson, null, 2)
    }
  }
}

async function loadProfileFromLatestHistory() {
  try {
    const { data: list } = await resumeApi.meHistory()
    const latest = Array.isArray(list) && list.length ? list[0] : null
    if (!latest?.id) return null
    const { data: detail } = await resumeApi.meHistoryDetail(latest.id)
    const snap = detail?.snapshot || detail || {}
    return {
      rawData: snap,
      profileJson: parseAiResult(snap?.aiResult) || {},
      completeness: 0,
    }
  } catch (e) {
    console.warn('从解析历史恢复人物画像失败:', e)
    return null
  }
}

function buildProfileSnapshot(sp) {
  if (!sp) return null
  const pj = sp.profileJson || sp.profile_json || {}
  const basic = pj.basic_info || pj.basicInfo || {}
  const name = String(basic.name || pj.name || '').trim()
  const email = String(basic.email || pj.email || '').trim()
  const phone = String(basic.phone || pj.phone || '').trim()
  const edu0 = Array.isArray(pj.education) && pj.education.length ? pj.education[0] : {}
  const major = String(pj.major || edu0.major || '').trim()
  const degree = String(pj.degree || edu0.degree || '').trim()
  const school = String(edu0.school || pj.school || '').trim()
  const grade = String(pj.grade || '').trim()

  let skillTags = []
  const sk = pj.skills
  if (Array.isArray(sk)) {
    skillTags = sk.map((x) => String(x).trim()).filter(Boolean)
  } else if (sk && typeof sk === 'object') {
    const ps = sk.professional_skills || sk.professionalSkills
    const ts = sk.technical_skills || sk.technicalSkills
    if (Array.isArray(ps)) skillTags.push(...ps)
    if (Array.isArray(ts)) skillTags.push(...ts)
  }
  if (!skillTags.length && Array.isArray(pj.skill_tags)) {
    skillTags = pj.skill_tags.map((x) => String(x).trim()).filter(Boolean)
  }
  if (!skillTags.length && typeof pj.skill_tags === 'string') {
    try {
      const parsed = JSON.parse(pj.skill_tags)
      if (Array.isArray(parsed)) skillTags = parsed.map((x) => String(x).trim()).filter(Boolean)
    } catch {
      skillTags = pj.skill_tags.split(/[,，;；]/).map((x) => x.trim()).filter(Boolean)
    }
  }
  if (!skillTags.length && typeof pj.skills === 'string') {
    skillTags = pj.skills.split(/[,，;；]/).map((x) => x.trim()).filter(Boolean)
  }

  const tags = [...new Set(skillTags)].slice(0, 14)
  const rawEval = pj.self_evaluation || pj.selfEvaluation || (pj.summary ? String(pj.summary) : '') || ''
  const fullIntro = String(rawEval).trim()
  const selfIntro = fullIntro.length > 200 ? `${fullIntro.slice(0, 200)}...` : fullIntro

  let c = sp.completeness
  if (c == null) c = 0
  const completenessPct = c <= 1 ? Math.round(Number(c) * 100) : Math.min(100, Math.round(Number(c)))
  const hasResume = completenessPct > 0 || Boolean(name) || tags.length > 0 || Boolean(major)

  return {
    displayName: name || auth.userInfo?.username || '',
    email,
    phone,
    major,
    degree,
    school,
    grade,
    skillTags: tags,
    selfIntro,
    completenessPct,
    hasResume,
  }
}

const snapshot = computed(() => buildProfileSnapshot(profile.raw))
const avatarLetter = computed(() => {
  const n = snapshot.value?.displayName || auth.userInfo?.username || '?'
  const ch = n.trim().charAt(0)
  return /[a-zA-Z]/.test(ch) ? ch.toUpperCase() : (ch || '?')
})

function parseAiResult(raw) {
  if (!raw || typeof raw !== 'string') return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function withTimeout(promise, ms, message) {
  let timer = null
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message || '请求超时')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer)
  })
}

// 从画像 JSON 中提取信息
function extractTitle(row) {
  const pj = row.profileJson || {}
  return pj.jobTitle || pj.title || ''
}
function extractIndustry(row) {
  const pj = row.profileJson || {}
  return pj.industry || ''
}
function extractCompany(row) {
  const pj = row.profileJson || {}
  return pj.companyName || pj.company || ''
}
function extractSalary(row) {
  const pj = row.profileJson || {}
  const salary = pj.salary || pj.salaryRange || ''
  if (salary && salary.min && salary.max) {
    const unit = salary.period === 'year' ? '万/年' : 'K/月'
    return `${salary.min}-${salary.max}${unit}`
  }
  return typeof salary === 'string' ? salary : ''
}

// 人岗匹配度雷达图配置
const matchingRadarOption = computed(() => {
  if (!analyze.result) return {}
  
  // 模拟能力数据
  const userAbilities = {
    skills: analyze.result.skillMatch?.score || 0,
    experience: analyze.result.experienceMatch?.score || 0,
    education: analyze.result.educationMatch?.score || 0,
    competitiveness: analyze.result.competitivenessMatch?.score || 0,
    location: analyze.result.locationMatch?.score || 0,
    salary: analyze.result.salaryMatch?.score || 0
  }
  
  const jobRequirements = {
    skills: 90,
    experience: 85,
    education: 80,
    competitiveness: 85,
    location: 75,
    salary: 75
  }
  
  return {
    color: ['#38bdf8', '#8b5cf6'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['个人能力', '岗位要求'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center'
    },
    radar: {
      indicator: [
        { name: '技能匹配', max: 100 },
        { name: '经验匹配', max: 100 },
        { name: '教育匹配', max: 100 },
        { name: '竞争力匹配', max: 100 },
        { name: '地点匹配', max: 100 },
        { name: '薪资匹配', max: 100 }
      ],
      radius: '70%',
      center: ['50%', '50%'],
      axisName: {
        color: '#64748b',
        fontSize: 11
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(125, 200, 230, 0.25)'
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: [
            'rgba(225, 245, 254, 0.4)',
            'rgba(186, 230, 253, 0.3)',
            'rgba(125, 211, 252, 0.2)',
            'rgba(56, 189, 248, 0.1)'
          ]
        }
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(125, 200, 230, 0.3)'
        }
      }
    },
    series: [
      {
        name: '能力匹配',
        type: 'radar',
        data: [
          {
            value: [
              userAbilities.skills,
              userAbilities.experience,
              userAbilities.education,
              userAbilities.competitiveness,
              userAbilities.location,
              userAbilities.salary
            ],
            name: '个人能力',
            areaStyle: {
              color: 'rgba(56, 189, 248, 0.3)'
            },
            lineStyle: {
              width: 3,
              color: '#38bdf8'
            },
            itemStyle: {
              color: '#38bdf8'
            }
          },
          {
            value: [
              jobRequirements.skills,
              jobRequirements.experience,
              jobRequirements.education,
              jobRequirements.competitiveness,
              jobRequirements.location,
              jobRequirements.salary
            ],
            name: '岗位要求',
            areaStyle: {
              color: 'rgba(139, 92, 246, 0.3)'
            },
            lineStyle: {
              width: 3,
              color: '#8b5cf6'
            },
            itemStyle: {
              color: '#8b5cf6'
            }
          }
        ]
      }
    ]
  }
})
</script>

<style scoped>
.match-page {
  max-width: 1220px;
}

.block {
  margin-bottom: var(--cp-space-section);
}

.profile-mode-card {
  margin-bottom: var(--cp-space-section);
  background:
    linear-gradient(145deg, rgba(14, 165, 233, 0.06) 0%, rgba(99, 102, 241, 0.06) 100%),
    var(--cp-mist-surface-soft);
}

.profile-mode-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.profile-mode-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #334155;
}

.profile-mode-desc {
  margin: 10px 0 0;
  color: var(--cp-muted);
  font-size: 0.88rem;
}

.profile-mode-tools {
  margin-top: 12px;
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

/* 参考 frontend 的人物画像横幅样式 */
.profile-hero {
  position: relative;
  overflow: hidden;
  margin-bottom: var(--cp-space-section);
  background:
    radial-gradient(ellipse 90% 80% at 100% 0%, rgba(99, 102, 241, 0.09) 0%, transparent 52%),
    radial-gradient(ellipse 70% 60% at 0% 100%, rgba(56, 189, 248, 0.08) 0%, transparent 50%),
    var(--cp-mist-surface-soft);
}

.profile-hero__blobs {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.ph-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(40px);
  opacity: 0.55;
}

.ph-blob--a {
  width: 180px;
  height: 180px;
  background: rgba(129, 140, 248, 0.35);
  top: -60px;
  right: -40px;
}

.ph-blob--b {
  width: 140px;
  height: 140px;
  background: rgba(56, 189, 248, 0.3);
  bottom: -50px;
  left: 10%;
}

.profile-hero__head {
  position: relative;
  z-index: 1;
  margin-bottom: 16px;
}

.profile-hero__title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.profile-hero__icon {
  font-size: 1.2rem;
  color: #6366f1;
}

.profile-hero__title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
}

.profile-hero__sub {
  margin: 0;
  color: var(--cp-muted);
  font-size: 0.88rem;
}

.profile-skeleton {
  position: relative;
  z-index: 1;
}

.profile-hero__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.profile-hero__identity {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.profile-avatar {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.4rem;
  font-weight: 700;
  background: linear-gradient(145deg, #6366f1 0%, #8b5cf6 48%, #38bdf8 100%);
}

.profile-name {
  font-size: 1.12rem;
  font-weight: 700;
  margin-bottom: 8px;
}

.profile-meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.82rem;
  color: #475569;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(125, 200, 230, 0.45);
}

.meta-pill--muted {
  color: var(--cp-muted);
}

.profile-contact {
  margin-top: 6px;
  font-size: 0.82rem;
  color: var(--cp-muted);
}

.dot {
  margin: 0 6px;
  opacity: 0.6;
}

.skills-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  color: var(--cp-muted);
}

.skills-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-chip {
  border: none !important;
}

.profile-intro {
  margin: 0;
  padding: 12px 14px;
  font-size: 0.9rem;
  color: #475569;
  background: rgba(255, 255, 255, 0.55);
  border-radius: var(--cp-radius-sm);
  border-left: 3px solid #818cf8;
}

.profile-empty {
  text-align: center;
  padding: 20px 10px;
}

.profile-empty__icon {
  font-size: 2rem;
  color: #94a3b8;
}

.profile-empty__text {
  margin: 8px 0 12px;
  color: var(--cp-muted);
}

.analyze-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.analyze-tip {
  margin: 10px 0 0;
  color: var(--cp-muted);
  font-size: 12px;
}

.block-title {
  margin: 0 0 14px;
  font-size: 0.98rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.result-panel {
  min-height: 200px;
}

.match-summary {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.score-ring {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: linear-gradient(145deg, #dbeafe 0%, #e0e7ff 48%, #ede9fe 100%);
  color: #334155;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.12);
}

.score-ring .num {
  font-size: 1.65rem;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.score-ring .lbl {
  font-size: 0.68rem;
  opacity: 0.92;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.rec-text {
  flex: 1;
  margin: 0;
  line-height: 1.65;
  color: var(--cp-text);
}

.empty-hint {
  color: var(--cp-muted);
  padding: 28px 0;
  text-align: center;
  font-size: 0.92rem;
}

.sub-title {
  margin: 22px 0 12px;
  font-size: 0.95rem;
  font-weight: 600;
}

.detail-block {
  margin-bottom: 18px;
}

.detail-block h4 {
  margin: 0 0 8px;
  font-size: 0.95rem;
}

.detail-block p {
  margin: 6px 0;
  font-size: 0.9rem;
  line-height: 1.6;
}

.detail-text {
  white-space: pre-wrap;
  line-height: 1.65;
  font-size: 0.9rem;
  color: var(--cp-text);
}

.profile-container {
  padding: 8px 0;
}

.profile-header {
  text-align: center;
  margin-bottom: 16px;
}

.profile-title {
  margin: 0 0 8px;
  font-size: 1.3rem;
  font-weight: 700;
}

.profile-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.profile-summary {
  display: flex;
  justify-content: center;
  gap: 24px;
  padding: 12px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.06) 100%);
  border-radius: 12px;
  flex-wrap: wrap;
}

.summary-item {
  text-align: center;
}

.summary-item.salary .summary-value {
  color: #f56c6c;
  font-weight: 700;
}

.summary-label {
  display: block;
  font-size: 0.8rem;
  color: var(--cp-muted);
  margin-bottom: 4px;
}

.summary-value {
  font-size: 1rem;
  font-weight: 600;
}

.profile-section {
  margin-bottom: 16px;
}

.section-title {
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
}

.item-list {
  margin: 0;
  padding-left: 20px;
}

.chart-container {
  margin: 20px 0;
  height: 400px;
  width: 100%;
  position: relative;
}

.matching-radar {
  width: 100%;
  height: 100%;
}
</style>
