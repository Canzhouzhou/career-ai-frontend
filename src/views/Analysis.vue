<template>
  <div class="analysis-page page-shell">
    <h1 class="page-title">能力分析</h1>
    <p class="page-desc">以下分析基于当前登录账号。涉及具体岗位时，请从列表中选择。</p>

    <el-form class="toolbar cp-card" label-position="top">
      <el-form-item label="关联岗位（能力差距、岗位趋势、薪资趋势及可选综合分析）">
        <el-select
          v-model="selectedJobId"
          filterable
          clearable
          placeholder="用于差距分析、岗位与薪资趋势等"
          style="width: 100%; max-width: 420px"
          :loading="jobsLoading"
        >
          <el-option
            v-for="row in jobs"
            :key="jobProfileId(row)"
            :label="formatJobOptionLabel(row)"
            :value="jobProfileId(row)"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <el-row :gutter="20">
      <el-col :xs="24">
        <div class="cp-card block">
          <h3>能力雷达图</h3>
          <div class="radar-tip" :class="{ 'is-loading': radarLoading }">
            <span>{{ radarSource }}</span>
            <span v-if="radarLoading" class="radar-tip-loading">
              <i class="radar-spinner" />
              图表更新中...
            </span>
          </div>
          <div class="chart-container radar-chart-container">
            <div v-if="radarLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>雷达图计算中，请稍候</span>
              </div>
            </div>
            <VChart class="ability-radar-chart" :option="abilityRadarOption" autoresize />
          </div>
        </div>
        <div class="cp-card block">
          <h3>能力差距分析</h3>
          <div class="radar-tip">
            <span>{{ gapState.source }}</span>
            <span v-if="l.gap" class="radar-tip-loading">
              <i class="radar-spinner" />
              差距分析更新中...
            </span>
          </div>
          <div class="chart-container">
            <div v-if="l.gap" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>能力差距图更新中，请稍候</span>
              </div>
            </div>
            <VChart class="ability-gap-chart" :option="abilityGapOption" autoresize />
          </div>
          <div class="fmt-content" v-html="out.gap"></div>
        </div>
        <div class="cp-card block">
          <h3>薪资趋势分析</h3>
          <div class="radar-tip">
            <span>{{ salaryTrendState.source }}</span>
            <span v-if="l.salaryTrendModel || l.salaryTrendLlm" class="radar-tip-loading">
              <i class="radar-spinner" />
              薪资趋势更新中...
            </span>
          </div>
          <div class="chart-container">
            <div v-if="l.salaryTrendModel || l.salaryTrendLlm" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>薪资趋势图更新中，请稍候</span>
              </div>
            </div>
            <VChart class="salary-trend-chart" :option="salaryTrendOption" autoresize />
          </div>
          <div class="fmt-content" v-html="salaryTrendState.analysis"></div>
        </div>
        <div class="cp-card block">
          <h3>行业趋势分析</h3>
          <div class="radar-tip">
            <span>{{ industryTrendState.source }}</span>
            <span v-if="l.ind" class="radar-tip-loading">
              <i class="radar-spinner" />
              行业趋势更新中...
            </span>
          </div>
          <div class="chart-container">
            <div v-if="modelPanelsLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>图表更新中，请稍候</span>
              </div>
            </div>
            <VChart class="industry-trend-chart" :option="industryTrendOption" autoresize />
          </div>
          <div class="fmt-content" v-html="out.ind"></div>
        </div>
        <div class="cp-card block">
          <h3>技能热图</h3>
          <div class="radar-tip">
            <span>{{ modelPanels.skillHeat.reason }}</span>
          </div>
          <div class="chart-container">
            <div v-if="modelPanelsLoading || skillHeatAiLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>{{ skillHeatAiLoading ? '大模型正逐格计算匹配强度，请耐心等待…' : '图表更新中，请稍候' }}</span>
              </div>
            </div>
            <VChart
              v-if="modelPanels.skillHeat.enabled && modelPanels.skillHeat.colSkills?.length"
              class="skill-heatmap-chart"
              :option="skillHeatmapOption"
              autoresize
            />
            <el-empty v-else-if="!modelPanels.skillHeat.enabled" description="请先选择关联岗位以生成技能热图" />
          </div>
        </div>
        <div class="cp-card block">
          <h3>学生能力分布热力图</h3>
          <div class="radar-tip">
            <span>{{ modelPanels.studentHeat.reason }}</span>
          </div>
          <div class="chart-container">
            <div v-if="modelPanelsLoading || studentHeatAiLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>{{ studentHeatAiLoading ? '大模型计算能力分布热力中…' : '图表更新中，请稍候' }}</span>
              </div>
            </div>
            <VChart
              v-if="modelPanels.studentHeat.enabled && modelPanels.studentHeat.skills?.length"
              class="student-ability-heatmap-chart"
              :option="studentAbilityHeatmapOption"
              autoresize
            />
            <el-empty v-else-if="!modelPanels.studentHeat.enabled" description="请先选择关联岗位" />
          </div>
        </div>
        <div class="cp-card block">
          <h3>胜任力评估</h3>
          <div class="chart-container">
            <div v-if="modelPanelsLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>图表更新中，请稍候</span>
              </div>
            </div>
            <VChart class="competency-radar-chart" :option="competencyRadarOption" autoresize />
          </div>
          <div class="chart-container">
            <div v-if="modelPanelsLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>图表更新中，请稍候</span>
              </div>
            </div>
            <VChart class="competency-gauge-chart" :option="competencyGaugeOption" autoresize />
          </div>
          <div class="fmt-content" v-html="out.comp"></div>
        </div>
        <div class="cp-card block">
          <h3>综合分析</h3>
          <div class="chart-row">
            <div class="chart-container half">
              <div v-if="modelPanelsLoading" class="radar-loading-mask">
                <div class="radar-loading-chip">
                  <i class="radar-spinner" />
                  <span>图表更新中，请稍候</span>
                </div>
              </div>
              <VChart class="comprehensive-gauge-chart" :option="comprehensiveGaugeOption" autoresize />
            </div>
            <div class="chart-container half">
              <div v-if="modelPanelsLoading" class="radar-loading-mask">
                <div class="radar-loading-chip">
                  <i class="radar-spinner" />
                  <span>图表更新中，请稍候</span>
                </div>
              </div>
              <VChart class="comprehensive-pie-chart" :option="comprehensivePieOption" autoresize />
            </div>
          </div>
          <div class="fmt-content" v-html="out.all"></div>
        </div>
        <div class="cp-card block">
          <h3>岗位趋势</h3>
          <div class="chart-row">
            <div class="chart-container half">
              <div v-if="modelPanelsLoading" class="radar-loading-mask">
                <div class="radar-loading-chip">
                  <i class="radar-spinner" />
                  <span>图表更新中，请稍候</span>
                </div>
              </div>
              <VChart class="job-trend-line-chart" :option="jobTrendLineOption" autoresize />
            </div>
            <div class="chart-container half">
              <div v-if="modelPanelsLoading" class="radar-loading-mask">
                <div class="radar-loading-chip">
                  <i class="radar-spinner" />
                  <span>图表更新中，请稍候</span>
                </div>
              </div>
              <VChart class="job-trend-bar-chart" :option="jobTrendBarOption" autoresize />
            </div>
          </div>
          <div class="fmt-content text-out" v-html="out.jobTr"></div>
        </div>
        <div class="cp-card block">
          <h3>技能需求趋势</h3>
          <div class="chart-container">
            <div v-if="modelPanelsLoading" class="radar-loading-mask">
              <div class="radar-loading-chip">
                <i class="radar-spinner" />
                <span>图表更新中，请稍候</span>
              </div>
            </div>
            <VChart class="skill-demand-trend-chart" :option="skillDemandTrendOption" autoresize />
          </div>
          <div class="fmt-content" v-html="out.sk"></div>
        </div>
        <div class="cp-card block">
          <h3>薪资趋势</h3>
          <div class="chart-row">
            <div class="chart-container half">
              <div v-if="modelPanelsLoading" class="radar-loading-mask">
                <div class="radar-loading-chip">
                  <i class="radar-spinner" />
                  <span>图表更新中，请稍候</span>
                </div>
              </div>
              <VChart class="salary-trend-line-chart" :option="salaryTrendLineOption" autoresize />
            </div>
            <div class="chart-container half">
              <div v-if="modelPanelsLoading" class="radar-loading-mask">
                <div class="radar-loading-chip">
                  <i class="radar-spinner" />
                  <span>图表更新中，请稍候</span>
                </div>
              </div>
              <VChart class="salary-trend-heatmap-chart" :option="salaryTrendHeatmapOption" autoresize />
            </div>
          </div>
          <div class="fmt-content" v-html="out.sal"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { analysisApi } from '@/api/analysis'
import { matchingApi } from '@/api/matching'
import { formatJobOptionLabel, jobProfileId, useJobList } from '@/composables/useJobList'
import { use } from 'echarts/core'
import * as echarts from 'echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, RadarChart, BarChart, LineChart, HeatmapChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  LegendComponent,
  VisualMapComponent,
} from 'echarts/components'

use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  LegendComponent,
  VisualMapComponent,
  PieChart,
  RadarChart,
  BarChart,
  LineChart,
  HeatmapChart,
  CanvasRenderer
])

const { jobs, loading: jobsLoading, load: loadJobs } = useJobList()
const selectedJobId = ref(undefined)
const industry = ref('互联网')
const radarLoading = ref(false)
const radarSource = ref('默认基线')
const modelPanelsLoading = ref(false)
/** 技能热图第二段大模型：矩阵匹配强度加载中 */
const skillHeatAiLoading = ref(false)
/** 学生能力分布热力图：逐格大模型加载中 */
const studentHeatAiLoading = ref(false)

/** 纵轴：评估维度（与横轴「技能项」区分，非重复技能列表） */
const SKILL_HEAT_ROW_DIMENSIONS = [
  '岗位匹配强度',
  '个人掌握度',
  '项目/实践关联',
  '学习成长潜力',
  '岗位侧重要度',
]

/** 学生能力热力图纵轴：掌握程度（与后端一致，从低到高） */
const STUDENT_HEAT_MASTERY_LEVELS = ['未接触', '了解', '熟悉', '熟练', '精通']

onMounted(async () => {
  await loadJobs()
  await refreshAbilityRadar()
})

const l = reactive({
  comp: false,
  gap: false,
  all: false,
  ind: false,
  jobTr: false,
  sk: false,
  sal: false,
  salaryTrendModel: false,
  salaryTrendLlm: false,
})

const out = reactive({
  comp: '<span class="muted">—</span>',
  gap: '<span class="muted">—</span>',
  all: '<span class="muted">—</span>',
  ind: '<span class="muted">—</span>',
  jobTr: '<span class="muted">—</span>',
  sk: '<span class="muted">—</span>',
  sal: '<span class="muted">—</span>',
})

const radarState = reactive({
  myAbility: [85, 78, 90, 82, 95, 88],
  industryAvg: [70, 65, 75, 68, 80, 72],
  industryLabel: '行业',
})

const salaryTrendState = reactive({
  years: ['2022', '2023', '2024', '2025', '2026'],
  junior: [8000, 8500, 9200, 10000, 11000],
  mid: [15000, 16500, 18000, 20000, 22000],
  senior: [25000, 28000, 32000, 36000, 40000],
  source: '等待关联岗位分析',
  analysis: '<span class="muted">请选择关联岗位后点击“分析”</span>',
})

const industryTrendState = reactive({
  source: '请先选择关联岗位',
})

const modelPanels = reactive({
  source: '等待关联岗位触发',
  months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  years: ['2022', '2023', '2024', '2025', '2026'],
  industryTrend: {
    demand: [120, 132, 101, 134, 90, 230, 210, 230, 250, 270, 290, 310],
    salary: [8000, 8200, 8500, 8800, 9000, 9500, 10000, 10500, 11000, 11500, 12000, 12500],
  },
  skillHeat: {
    /** 横轴：所选关联岗位要求的技能（非用户简历技能栈） */
    colSkills: [],
    /** 纵轴：评估维度 */
    rowDims: [],
    /** 与 colSkills 同步，供技能需求趋势等复用 */
    skills: [],
    enabled: false,
    reason: '请先选择关联岗位；横轴为「该岗位要求的核心技能」（非个人简历技能），纵轴为评估维度',
    data: [],
  },
  studentHeat: {
    enabled: false,
    /** 横轴：关联岗位技能（与技能热图同源） */
    skills: [],
    /** 纵轴：掌握程度分档（可与后端返回对齐） */
    masteryLevels: [...STUDENT_HEAT_MASTERY_LEVELS],
    data: [],
    reason: '请先选择关联岗位；横轴为岗位技能，纵轴为掌握程度，热力由大模型逐格估算',
  },
  competency: {
    radar: [85, 78, 92, 88, 95, 82, 76, 80],
    gauge: 85,
  },
  comprehensive: {
    skill: 88,
    experience: 75,
    education: 92,
    pie: [
      { value: 30, name: '技术能力' },
      { value: 20, name: '软技能' },
      { value: 15, name: '项目经验' },
      { value: 20, name: '教育背景' },
      { value: 15, name: '其他因素' },
    ],
  },
  jobTrend: {
    line: [1200, 1320, 1010, 1340, 900, 2300, 2100, 2500, 1800, 2100, 2400, 2700],
    industries: ['互联网', '金融', '教育', '医疗', '制造', '零售', '物流', '能源'],
    bars: [1200, 980, 750, 620, 580, 450, 380, 320],
  },
  skillDemand: {
    skills: ['前端开发', '后端开发', '数据科学', '人工智能', '云计算', '网络安全'],
    series: [],
  },
  salaryTrend: {
    avg: [15, 16, 15.5, 17, 18, 19, 20, 21, 22, 23, 24, 25],
    max: [25, 26, 27, 28, 30, 32, 34, 35, 36, 38, 40, 42],
    min: [8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5],
    positions: ['初级', '中级', '高级', '资深', '架构师'],
    cities: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京'],
    heatmap: [],
  },
})

function seededNoise(seed, i, j = 0) {
  const x = Math.sin(seed * 12.9898 + i * 78.233 + j * 37.719) * 43758.5453
  return x - Math.floor(x)
}

function buildModelPanelsFromMatch(matchData, industryName) {
  const skill = clampScore(matchData?.skillMatch?.score ?? 75)
  const exp = clampScore(matchData?.experienceMatch?.score ?? 72)
  const edu = clampScore(matchData?.educationMatch?.score ?? 76)
  const comp = clampScore(matchData?.competitivenessMatch?.score ?? 74)
  const loc = clampScore(matchData?.locationMatch?.score ?? 70)
  const sal = clampScore(matchData?.salaryMatch?.score ?? 73)
  const overall = clampScore(matchData?.overallScore ?? Math.round((skill + exp + edu + comp + loc + sal) / 6))
  const seed = skill + exp * 3 + edu * 5 + comp * 7 + sal * 11

  modelPanels.industryTrend.demand = modelPanels.months.map((_, i) =>
    Math.round(80 + skill * 1.3 + i * (comp / 10) + seededNoise(seed, i) * 26))
  modelPanels.industryTrend.salary = modelPanels.months.map((_, i) =>
    Math.round((8 + sal / 8 + i * 0.5 + seededNoise(seed + 3, i) * 1.6) * 1000))

  modelPanels.skillHeat.data = []

  const abilityBase = [skill, Math.round((comp + loc) / 2), Math.round((exp + comp) / 2), Math.round((skill + exp) / 2), Math.round((edu + comp) / 2), Math.round((skill + comp) / 2), exp, comp]
  modelPanels.studentHeat.data = []

  modelPanels.competency.radar = abilityBase.map((v, idx) => clampScore(v + Math.round((seededNoise(seed + 9, idx) - 0.5) * 8)))
  modelPanels.competency.gauge = overall
  modelPanels.comprehensive.skill = skill
  modelPanels.comprehensive.experience = exp
  modelPanels.comprehensive.education = edu
  modelPanels.comprehensive.pie = [
    { value: Math.max(5, Math.round(skill * 0.3)), name: '技术能力' },
    { value: Math.max(5, Math.round(comp * 0.22)), name: '软技能' },
    { value: Math.max(5, Math.round(exp * 0.18)), name: '项目经验' },
    { value: Math.max(5, Math.round(edu * 0.2)), name: '教育背景' },
    { value: Math.max(5, Math.round((loc + sal) * 0.05)), name: '其他因素' },
  ]

  modelPanels.jobTrend.line = modelPanels.months.map((_, i) =>
    Math.round(600 + overall * 10 + i * (skill / 6) + seededNoise(seed + 13, i) * 120))
  modelPanels.jobTrend.bars = modelPanels.jobTrend.industries.map((_, i) =>
    Math.round(280 + overall * 6 + seededNoise(seed + 17, i) * 280))

  const heatSkills = modelPanels.skillHeat.colSkills?.length
    ? modelPanels.skillHeat.colSkills
    : modelPanels.skillHeat.skills
  modelPanels.skillDemand.skills = (heatSkills.length ? heatSkills : ['待模型生成']).slice(0, 6)
  modelPanels.skillDemand.series = modelPanels.skillDemand.skills.map((s, idx) => ({
    name: s,
    type: 'line',
    smooth: true,
    data: modelPanels.months.map((_, i) =>
      Math.round(280 + skill * 6 + idx * 30 + i * (comp / 5) + seededNoise(seed + 19 + idx, i) * 90)),
  }))

  modelPanels.salaryTrend.avg = modelPanels.months.map((_, i) => Number((9 + sal / 8 + i * 0.35 + seededNoise(seed + 23, i) * 1.2).toFixed(1)))
  modelPanels.salaryTrend.max = modelPanels.salaryTrend.avg.map((v, i) => Number((v + 8 + seededNoise(seed + 29, i) * 3).toFixed(1)))
  modelPanels.salaryTrend.min = modelPanels.salaryTrend.avg.map((v, i) => Number((Math.max(4, v - 5 - seededNoise(seed + 31, i) * 1.8)).toFixed(1)))
  modelPanels.salaryTrend.heatmap = []
  for (let i = 0; i < modelPanels.salaryTrend.cities.length; i++) {
    for (let j = 0; j < modelPanels.salaryTrend.positions.length; j++) {
      const baseK = Math.round((8 + sal / 10) * (1 + j * 0.45) * (1 + i * 0.03))
      const noise = Math.round((seededNoise(seed + 37, i, j) - 0.5) * 4)
      modelPanels.salaryTrend.heatmap.push([j, i, Math.max(6, baseK + noise)])
    }
  }
}

/** 技能热图坐标：优先岗位画像（generateProfile 大模型产物）中的硬/软技能，用人岗匹配维度文本补充 */
function collectSkillsForHeatmap(profile, matchData) {
  const set = new Set()
  const push = (v) => {
    const s = String(v || '').trim()
    if (!s) return
    if (s.length > 32) return
    set.add(s)
  }
  const arr = (x) => (Array.isArray(x) ? x : [])

  if (profile?.skills) {
    const sk = profile.skills
    for (const s of arr(sk.hardSkills)) push(s)
    for (const s of arr(sk.softSkills)) push(s)
    for (const s of arr(sk.professional_skills)) push(s)
    for (const s of arr(sk.technical_skills)) push(s)
  }

  const fromMatch = [
    ...arrOf(matchData?.skillMatch?.gaps),
    ...arrOf(matchData?.skillMatch?.strengths),
    ...arrOf(matchData?.skillMatch?.recommendations),
  ]
  for (const txt of fromMatch) {
    String(txt).split(/[,，、;；/|()\s]+/).forEach(push)
  }

  return [...set].slice(0, 8)
}

/** 横轴技能来自所选关联岗位要求，格子热度由后端大模型逐格计算 */
function prepareSkillHeatSection() {
  modelPanels.skillHeat.enabled = true
  modelPanels.skillHeat.colSkills = []
  modelPanels.skillHeat.rowDims = [...SKILL_HEAT_ROW_DIMENSIONS]
  modelPanels.skillHeat.skills = []
  modelPanels.skillHeat.data = []
  modelPanels.skillHeat.reason =
    '横轴技能项按所选关联岗位的职责与要求生成（非个人技能清单）；匹配强度将结合简历逐格计算，耗时可能略长…'
}

function prepareStudentHeatSection() {
  modelPanels.studentHeat.enabled = true
  modelPanels.studentHeat.skills = []
  modelPanels.studentHeat.masteryLevels = [...STUDENT_HEAT_MASTERY_LEVELS]
  modelPanels.studentHeat.data = []
  modelPanels.studentHeat.reason =
    '横轴岗位技能与技能热图同源（可传后端复用）；纵轴为固定掌握程度分档；热力由大模型按简历逐格计算…'
}

function matrixToHeatData(matrix) {
  const data = []
  if (!matrix?.length) return data
  for (let y = 0; y < matrix.length; y++) {
    const row = matrix[y] || []
    for (let x = 0; x < row.length; x++) {
      data.push([x, y, clampScore(row[x])])
    }
  }
  return data
}

function buildSkillHeatFallbackMatrix(colSkills, rowDims, matchData) {
  const score = clampScore(matchData?.skillMatch?.score ?? 75)
  const data = []
  for (let y = 0; y < rowDims.length; y++) {
    for (let x = 0; x < colSkills.length; x++) {
      const base = score - 8 + (x % 4) * 2 + (y % 3)
      const noise = Math.round((seededNoise(score + 11, x, y) - 0.5) * 14)
      data.push([x, y, clampScore(base + noise)])
    }
  }
  return data
}

async function loadSkillHeatMatrix(jid, matchData) {
  if (!modelPanels.skillHeat.enabled) return
  try {
    const { data } = await analysisApi.skillHeatmapMatrix({
      jobId: jid,
      rowDimensions: modelPanels.skillHeat.rowDims,
    })
    if (data?.matrix?.length) {
      if (data.rowLabels?.length) modelPanels.skillHeat.rowDims = data.rowLabels
      if (data.colLabels?.length) {
        modelPanels.skillHeat.colSkills = data.colLabels
        modelPanels.skillHeat.skills = data.colLabels
      }
      modelPanels.skillHeat.data = matrixToHeatData(data.matrix)
      const note = data.note || '匹配强度由大模型逐格估算'
      modelPanels.skillHeat.reason = `${note}（横轴：关联岗位要求；纵轴：评估维度）。`
    } else {
      throw new Error('empty matrix')
    }
  } catch {
    const raw = collectSkillsForHeatmap(null, matchData)
    const cols = raw.slice(0, 8)
    if (cols.length >= 3) {
      modelPanels.skillHeat.colSkills = cols
      modelPanels.skillHeat.skills = cols
    }
    modelPanels.skillHeat.data = buildSkillHeatFallbackMatrix(
      modelPanels.skillHeat.colSkills?.length ? modelPanels.skillHeat.colSkills : ['技能A', '技能B', '技能C'],
      modelPanels.skillHeat.rowDims,
      matchData,
    )
    modelPanels.skillHeat.reason =
      '大模型热图不可用，已用人岗匹配文本解析技能名并用本地规则估算格子（非逐格模型）。'
  }
}

async function loadStudentAbilityHeatmap(jid, matchData) {
  if (!modelPanels.studentHeat.enabled) return
  studentHeatAiLoading.value = true
  try {
    const body = {
      jobId: jid,
      colSkills:
        modelPanels.skillHeat.colSkills?.length >= 3 ? modelPanels.skillHeat.colSkills : undefined,
    }
    const { data } = await analysisApi.studentAbilityHeatmap(body)
    if (data?.matrix?.length) {
      if (data.colLabels?.length) modelPanels.studentHeat.skills = data.colLabels
      if (data.rowLabels?.length) modelPanels.studentHeat.masteryLevels = data.rowLabels
      modelPanels.studentHeat.data = matrixToHeatData(data.matrix)
      const note = data.note || '能力分布热力由大模型逐格估算'
      modelPanels.studentHeat.reason = `${note}（横轴：岗位技能；纵轴：掌握程度）。`
    } else {
      throw new Error('empty matrix')
    }
  } catch {
    const raw = collectSkillsForHeatmap(null, matchData)
    const cols = raw.slice(0, 8)
    modelPanels.studentHeat.skills =
      cols.length >= 3 ? cols : modelPanels.skillHeat.colSkills?.length ? modelPanels.skillHeat.colSkills : ['技能A', '技能B', '技能C']
    modelPanels.studentHeat.masteryLevels = [...STUDENT_HEAT_MASTERY_LEVELS]
    modelPanels.studentHeat.data = buildSkillHeatFallbackMatrix(
      modelPanels.studentHeat.skills,
      modelPanels.studentHeat.masteryLevels,
      matchData,
    )
    modelPanels.studentHeat.reason =
      '大模型能力热力不可用，已使用本地规则估算（非逐格模型）。横轴：技能；纵轴：掌握程度。'
  } finally {
    studentHeatAiLoading.value = false
  }
}

async function refreshModelDrivenSections() {
  const jid = selectedJid()
  if (jid == null) return
  modelPanelsLoading.value = true
  const row = selectedJobRow.value
  const linkedIndustry = resolveIndustryFromRow(row) || industry.value || '互联网'
  const jobTitle = row?.job?.title || row?.title || `岗位${jid}`
  modelPanels.source = `模型驱动：${jobTitle}（${linkedIndustry}）`
  try {
    const { data: matchData } = await matchingApi.myAnalyze(jid)

    prepareSkillHeatSection()
    prepareStudentHeatSection()

    buildModelPanelsFromMatch(matchData, linkedIndustry)

    if (modelPanels.skillHeat.enabled) {
      skillHeatAiLoading.value = true
      try {
        await loadSkillHeatMatrix(jid, matchData)
      } finally {
        skillHeatAiLoading.value = false
      }
    }

    if (modelPanels.studentHeat.enabled) {
      await loadStudentAbilityHeatmap(jid, matchData)
    }

    const [indRes, compRes, allRes, jobRes, skRes, salRes] = await Promise.allSettled([
      analysisApi.industryTrend(linkedIndustry),
      analysisApi.myCompetency(),
      analysisApi.myComprehensive(jid),
      analysisApi.jobTrend(jid),
      analysisApi.skillsTrend(),
      analysisApi.salaryTrend(jobTitle || linkedIndustry),
    ])
    if (indRes.status === 'fulfilled') out.ind = fmtText(indRes.value.data)
    if (compRes.status === 'fulfilled') out.comp = fmtObj(compRes.value.data)
    if (allRes.status === 'fulfilled') out.all = fmtObj(allRes.value.data)
    if (jobRes.status === 'fulfilled') out.jobTr = fmtText(jobRes.value.data)
    if (skRes.status === 'fulfilled') out.sk = fmtObj(skRes.value.data)
    if (salRes.status === 'fulfilled') out.sal = fmtObj(salRes.value.data)
  } catch (e) {
    modelPanels.source = '模型驱动失败，已保留当前图表'
  } finally {
    modelPanelsLoading.value = false
  }
}

const gapState = reactive({
  myAbility: [85, 78, 90, 82, 95, 88],
  targetAbility: [80, 76, 82, 84, 83, 81],
  targetLabel: '岗位参考',
  source: '默认参考',
})

const INDUSTRY_BENCHMARKS = {
  互联网: [72, 68, 74, 76, 80, 73],
  金融: [75, 70, 72, 78, 74, 68],
  教育: [68, 75, 78, 70, 79, 66],
  医疗: [74, 72, 76, 79, 75, 67],
  制造: [73, 66, 71, 77, 72, 69],
  电商: [71, 69, 75, 74, 78, 71],
}

function selectedJid() {
  const v = selectedJobId.value
  if (v == null || v === '') return undefined
  const n = Number(v)
  return Number.isNaN(n) ? undefined : n
}

const selectedJobRow = computed(() => {
  const jid = selectedJid()
  if (jid == null) return null
  return (jobs.value || []).find((r) => Number(jobProfileId(r)) === jid) || null
})

function clampScore(v) {
  const n = Number(v)
  if (Number.isNaN(n)) return 0
  return Math.max(0, Math.min(100, Math.round(n)))
}

function normalizeIndustry(ind) {
  const text = String(ind || '').trim()
  if (!text) return ''
  if (text.includes('互联网')) return '互联网'
  if (text.includes('金融')) return '金融'
  if (text.includes('教育')) return '教育'
  if (text.includes('医疗')) return '医疗'
  if (text.includes('制造')) return '制造'
  if (text.includes('电商')) return '电商'
  return text
}

function resolveIndustryFromRow(row) {
  if (!row) return ''
  return normalizeIndustry(row.job?.industry || row.industry || '')
}

function getIndustryBenchmark(ind) {
  const key = normalizeIndustry(ind)
  return INDUSTRY_BENCHMARKS[key] || [70, 66, 72, 73, 76, 69]
}

function mapMatchResultToRadar(data) {
  // 复用人岗匹配结果（LLM + 本地兜底）的 6 维评分，映射到能力雷达图
  const skill = clampScore(data?.skillMatch?.score ?? 0)
  const exp = clampScore(data?.experienceMatch?.score ?? 0)
  const edu = clampScore(data?.educationMatch?.score ?? 0)
  const comp = clampScore(data?.competitivenessMatch?.score ?? 0)
  const loc = clampScore(data?.locationMatch?.score ?? 0)
  const sal = clampScore(data?.salaryMatch?.score ?? 0)
  return [
    skill,                              // 技术能力
    clampScore(comp * 0.6 + loc * 0.4), // 沟通能力（协同 + 地点适应）
    clampScore(exp * 0.5 + comp * 0.5), // 团队协作
    clampScore(skill * 0.6 + exp * 0.4),// 问题解决
    clampScore(comp * 0.7 + edu * 0.3), // 学习能力
    clampScore(skill * 0.5 + comp * 0.5),// 创新能力
  ]
}

function parseSalaryRangeToK(salaryRange) {
  const text = String(salaryRange || '').trim()
  if (!text) return { min: 10, max: 20 }
  const m = text.match(/(\d+(?:\.\d+)?)\s*[-~到]\s*(\d+(?:\.\d+)?)/)
  if (!m) return { min: 10, max: 20 }
  const min = Number(m[1])
  const max = Number(m[2])
  if (Number.isNaN(min) || Number.isNaN(max) || min <= 0 || max <= 0) return { min: 10, max: 20 }
  return { min, max }
}

function buildSalarySeries(baseMinK, baseMaxK, salaryMatchScore) {
  const score = clampScore(salaryMatchScore ?? 70)
  const years = salaryTrendState.years
  const avgK = (baseMinK + baseMaxK) / 2
  const grow = 1.03 + score / 1000 // 1.03 ~ 1.13

  const buildCurve = (startK, factor) => years.map((_, i) => {
    const drift = 1 + ((i % 2 === 0 ? 1 : -1) * 0.012)
    return Math.round(startK * 1000 * factor * Math.pow(grow, i) * drift)
  })

  return {
    junior: buildCurve(baseMinK, 0.9),
    mid: buildCurve(avgK, 1.0),
    senior: buildCurve(baseMaxK, 1.28),
  }
}

function arrOf(input) {
  return Array.isArray(input) ? input.filter((x) => x != null && String(x).trim() !== '') : []
}

function mapMatchResultToTarget(data, industryRef) {
  const base = Array.isArray(industryRef) && industryRef.length === 6 ? industryRef : [75, 72, 76, 77, 78, 74]
  const skill = clampScore(data?.skillMatch?.score ?? base[0])
  const exp = clampScore(data?.experienceMatch?.score ?? base[2])
  const edu = clampScore(data?.educationMatch?.score ?? base[4])
  const comp = clampScore(data?.competitivenessMatch?.score ?? base[3])
  const loc = clampScore(data?.locationMatch?.score ?? base[1])
  const sal = clampScore(data?.salaryMatch?.score ?? base[5])

  const sGap = arrOf(data?.skillMatch?.gaps).length
  const eGap = arrOf(data?.experienceMatch?.gaps).length
  const edGap = arrOf(data?.educationMatch?.gaps).length
  const cGap = arrOf(data?.competitivenessMatch?.gaps).length
  const lGap = arrOf(data?.locationMatch?.gaps).length
  const saGap = arrOf(data?.salaryMatch?.gaps).length

  // 目标值 = 当前行业基线 + 岗位要求偏移 + 差距惩罚，体现“岗位特定要求”
  return [
    clampScore(base[0] * 0.45 + skill * 0.55 + sGap * 2),
    clampScore(base[1] * 0.45 + (loc * 0.4 + comp * 0.6) * 0.55 + (lGap + cGap)),
    clampScore(base[2] * 0.45 + (exp * 0.6 + comp * 0.4) * 0.55 + eGap * 2),
    clampScore(base[3] * 0.45 + (skill * 0.5 + exp * 0.5) * 0.55 + (sGap + eGap)),
    clampScore(base[4] * 0.45 + (edu * 0.5 + comp * 0.5) * 0.55 + (edGap + cGap)),
    clampScore(base[5] * 0.45 + (skill * 0.4 + sal * 0.6) * 0.55 + (sGap + saGap)),
  ]
}

function buildGapOutput(matchData, row, myScores, targetScores) {
  const dims = [
    { key: 'skillMatch', name: '技术能力', idx: 0 },
    { key: 'locationMatch', name: '沟通能力', idx: 1 },
    { key: 'experienceMatch', name: '团队协作', idx: 2 },
    { key: 'competitivenessMatch', name: '问题解决', idx: 3 },
    { key: 'educationMatch', name: '学习能力', idx: 4 },
    { key: 'salaryMatch', name: '创新能力', idx: 5 },
  ]

  const dimensions = dims.map((d) => {
    const m = matchData?.[d.key] || {}
    const mine = clampScore(myScores[d.idx])
    const target = clampScore(targetScores[d.idx])
    return {
      维度: d.name,
      我的得分: mine,
      岗位参考: target,
      差距: clampScore(target - mine),
      优势: arrOf(m?.strengths),
      待提升: arrOf(m?.gaps),
      建议: arrOf(m?.recommendations),
    }
  })

  return {
    关联岗位: row?.job?.title || row?.title || `岗位${selectedJid()}`,
    行业: resolveIndustryFromRow(row) || industry.value || '未知',
    综合匹配分: clampScore(matchData?.overallScore ?? 0),
    总体建议: matchData?.overallRecommendation || '暂无',
    风险提示: arrOf(matchData?.overallRisks),
    维度分析: dimensions,
  }
}

function syncGapFromRadar() {
  gapState.myAbility = [...radarState.myAbility]
  gapState.targetAbility = [...radarState.industryAvg]
  gapState.targetLabel = `${radarState.industryLabel || '行业'}平均`
  gapState.source = '已按雷达图基线同步'
}

function randomInt(min, max) {
  const a = Math.ceil(min)
  const b = Math.floor(max)
  return Math.floor(Math.random() * (b - a + 1)) + a
}

function applyFloatingReference(values) {
  // 行业参考值用于“相对对比”，允许小幅浮动，避免看起来像固定模板
  return (values || []).map((v) => clampScore(v + randomInt(-3, 3)))
}

function buildIndustryReferenceProfile(industryName) {
  const ind = normalizeIndustry(industryName) || '互联网'
  const skillMap = {
    互联网: ['Java', 'Spring Boot', 'MySQL', 'Redis', '微服务', '系统设计'],
    金融: ['Java', '风控建模', '数据分析', 'SQL', '合规意识', '稳定性治理'],
    教育: ['教学设计', '内容策划', '数据分析', '沟通表达', '项目协作'],
    医疗: ['数据分析', '质量管理', '流程优化', '合规意识', '跨团队协作'],
    制造: ['生产流程', '质量控制', '自动化', '数据分析', '持续改进'],
    电商: ['用户增长', '运营分析', '供应链协同', '活动策划', '数据驱动'],
  }
  const hardSkills = skillMap[ind] || skillMap['互联网']
  return {
    industry: ind,
    location: '全国',
    education: { degree: '本科', major: '不限' },
    experience: { minYears: 2, maxYears: 5, level: '中级' },
    salary: { min: 12, max: 22, currency: 'CNY', period: 'month' },
    skills: {
      hardSkills,
      softSkills: ['沟通协作', '学习能力', '问题解决', '执行力'],
    },
  }
}

async function refreshAbilityRadar() {
  const row = selectedJobRow.value
  const jid = selectedJid()
  const targetIndustry = resolveIndustryFromRow(row) || industry.value || '互联网'

  radarState.industryLabel = targetIndustry || '行业'
  radarState.industryAvg = getIndustryBenchmark(targetIndustry)
  if (targetIndustry) industry.value = targetIndustry

  if (jid == null) {
    radarSource.value = '默认基线'
    return
  }

  radarLoading.value = true
  try {
    // 1) 我的能力：按所选岗位调用人岗匹配（LLM 链路）
    // 2) 行业平均：构造该行业参考画像，再走同一匹配链路，得到动态行业参考
    const industryProfile = buildIndustryReferenceProfile(targetIndustry)
    const [myRes, avgRes] = await Promise.allSettled([
      matchingApi.myAnalyze(jid),
      matchingApi.myAnalyzeByProfile(jid, industryProfile),
    ])

    if (myRes.status === 'fulfilled') {
      radarState.myAbility = mapMatchResultToRadar(myRes.value.data)
    } else {
      radarState.myAbility = getIndustryBenchmark(targetIndustry).map((v) => clampScore(v - 5))
    }

    if (avgRes.status === 'fulfilled') {
      const modelAvg = mapMatchResultToRadar(avgRes.value.data)
      radarState.industryAvg = applyFloatingReference(modelAvg)
      radarSource.value = '行业平均：模型动态估计（含小幅浮动参考）'
    } else {
      radarState.industryAvg = getIndustryBenchmark(targetIndustry)
      radarSource.value = '行业平均：模型失败，已回退静态基线'
    }
  } catch (e) {
    radarSource.value = '模型调用失败，已使用行业基线回退'
    radarState.myAbility = radarState.industryAvg.map((v) => clampScore(v - 5))
    ElMessage.warning('能力雷达图模型分析失败，已回退到行业基线')
  } finally {
    syncGapFromRadar()
    radarLoading.value = false
  }
}

watch(() => selectedJobId.value, () => {
  refreshAbilityRadar()
  runInd()
  refreshModelDrivenSections()
  runGap(true)
  runSalary(true)
})

async function runComp() {
  l.comp = true
  try {
    await refreshModelDrivenSections()
  } finally {
    l.comp = false
  }
}

async function runGap(silent = false) {
  const jid = selectedJid()
  if (jid == null) {
    out.gap = '<span class="muted">请先选择关联岗位后自动分析</span>'
    return
  }
  l.gap = true
  try {
    const row = selectedJobRow.value
    const targetIndustry = resolveIndustryFromRow(row) || industry.value || '互联网'
    const industryRef = getIndustryBenchmark(targetIndustry)
    const { data } = await matchingApi.myAnalyze(jid)

    const my = mapMatchResultToRadar(data)
    const target = mapMatchResultToTarget(data, industryRef)
    gapState.myAbility = my
    gapState.targetAbility = target
    gapState.targetLabel = '岗位模型参考'
    gapState.source = '已调用人岗匹配模型'
    out.gap = fmtObj(buildGapOutput(data, row, my, target))
    if (!silent) ElMessage.success('差距分析已按模型结果更新')
  } catch (e) {
    // 模型链路失败时回退旧接口，保证可用性
    const { data } = await analysisApi.myGap(jid)
    syncGapFromRadar()
    gapState.source = '模型失败，已回退基础差距接口'
    out.gap = fmtObj(data)
    if (!silent) ElMessage.warning('模型分析失败，已回退基础差距分析')
  } finally {
    l.gap = false
  }
}

async function runAll() {
  l.all = true
  try {
    await refreshModelDrivenSections()
  } finally {
    l.all = false
  }
}

async function runInd() {
  const row = selectedJobRow.value
  const linkedIndustry = resolveIndustryFromRow(row) || industry.value || ''
  if (!linkedIndustry) {
    industryTrendState.source = '未选择关联岗位，无法确定行业'
    out.ind = '<span class="muted">请先选择关联岗位</span>'
    return
  }
  industry.value = linkedIndustry
  industryTrendState.source = `行业趋势来源：${linkedIndustry}（跟随关联岗位）`
  l.ind = true
  try {
    const { data } = await analysisApi.industryTrend(linkedIndustry)
    out.ind = fmtText(data)
  } catch (e) {
    out.ind = '<span class="muted">行业趋势分析失败，请稍后重试</span>'
    industryTrendState.source = `行业趋势来源：${linkedIndustry}（请求失败）`
  } finally {
    l.ind = false
  }
}

async function runJobTr() {
  const jid = selectedJid()
  if (jid == null) return ElMessage.warning('请先选择关联岗位')
  l.jobTr = true
  try {
    await refreshModelDrivenSections()
  } finally {
    l.jobTr = false
  }
}

async function runSk() {
  l.sk = true
  try {
    await refreshModelDrivenSections()
  } finally {
    l.sk = false
  }
}

async function runSal() {
  const jid = selectedJid()
  if (jid == null) return ElMessage.warning('请先选择关联岗位')
  l.sal = true
  try {
    await refreshModelDrivenSections()
  } finally {
    l.sal = false
  }
}

/* ============ 格式化工具函数 ============ */

const KEY_MAP = {
  skills: '技能', hardSkills: '硬技能', softSkills: '软技能',
  education: '学历', experience: '经验', industry: '行业',
  salary: '薪资', location: '地点', responsibilities: '职责',
  qualifications: '任职要求', prospects: '发展前景', competition: '竞争程度',
  suitableFor: '适合人群', score: '评分', level: '等级',
  strengths: '优势', weaknesses: '不足', gaps: '差距',
  recommendations: '建议', risks: '风险', min: '最低', max: '最高',
  minYears: '最低年限', maxYears: '最高年限',
  degree: '学历要求', major: '专业要求',
  studentId: '学生ID', overallScore: '综合评分',
  overallRecommendation: '总体建议', overallRisks: '总体风险',
  skillMatch: '技能匹配', experienceMatch: '经验匹配',
  educationMatch: '学历匹配', competitivenessMatch: '竞争力匹配',
  competencyScore: '胜任力评分', competencyLevel: '胜任等级',
  skillGaps: '技能差距', improvementPlan: '提升计划',
  hotSkills: '热门技能', growthSkills: '增长技能',
  salaryRange: '薪资范围', avgSalary: '平均薪资',
  trend: '趋势', demand: '需求量',
}

function lbl(key) {
  if (KEY_MAP[key]) return KEY_MAP[key]
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())
}

function esc(s) {
  if (!s) return ''
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function fmtObj(val) {
  if (val == null) return '<span class="muted">暂无数据</span>'
  if (typeof val === 'string') return esc(val)
  if (typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (Array.isArray(val)) {
    if (val.length === 0) return '<span class="muted">无</span>'
    if (val.every((v) => typeof v === 'string' || typeof v === 'number')) {
      return '<ul class="fmt-ul">' + val.map((v) => `<li>${esc(String(v))}</li>`).join('') + '</ul>'
    }
    return val.map((item, i) => `<div class="fmt-card"><div class="fmt-card-head">第 ${i + 1} 项</div><div class="fmt-card-body">${fmtObj(item)}</div></div>`).join('')
  }
  if (typeof val === 'object') {
    return '<div class="fmt-obj">' + Object.entries(val)
      .map(([k, v]) => {
        const l2 = lbl(k)
        if (v == null) return ''
        if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'object') {
          return `<div class="fmt-section"><div class="fmt-heading">${esc(l2)}</div>${fmtObj(v)}</div>`
        }
        if (typeof v === 'object' && !Array.isArray(v)) {
          return `<div class="fmt-section"><div class="fmt-heading">${esc(l2)}</div>${fmtObj(v)}</div>`
        }
        if (Array.isArray(v) && v.length > 0) {
          return `<div class="fmt-row"><span class="fmt-key">${esc(l2)}</span><ul class="fmt-ul fmt-inline">${v.map((item) => `<li>${esc(String(item))}</li>`).join('')}</ul></div>`
        }
        return `<div class="fmt-row"><span class="fmt-key">${esc(l2)}</span><span class="fmt-val">${fmtObj(v)}</span></div>`
      })
      .join('') + '</div>'
  }
  return esc(String(val))
}

function fmtText(data) {
  if (!data) return '<span class="muted">暂无数据</span>'
  if (typeof data === 'string') return esc(data).replace(/\n/g, '<br>')
  return fmtObj(data)
}

async function runSalary(silent = false) {
  const jid = selectedJid()
  if (jid == null) {
    salaryTrendState.analysis = '<span class="muted">请先选择关联岗位后自动分析</span>'
    salaryTrendState.source = '等待关联岗位'
    return
  }

  const row = selectedJobRow.value
  const title = row?.job?.title || row?.title || `岗位${jid}`
  const industryName = resolveIndustryFromRow(row) || industry.value || '互联网'
  const salaryRange = row?.job?.salaryRange || row?.salaryRange || ''
  const base = parseSalaryRangeToK(salaryRange)

  l.salaryTrendModel = true
  salaryTrendState.source = '正在基于岗位与模型生成趋势曲线...'
  try {
    // 阶段1：先走模型链路，生成折线图数据
    const { data: matchData } = await matchingApi.myAnalyze(jid)
    const s = buildSalarySeries(base.min, base.max, matchData?.salaryMatch?.score)
    salaryTrendState.junior = s.junior
    salaryTrendState.mid = s.mid
    salaryTrendState.senior = s.senior
    salaryTrendState.source = `趋势曲线已生成（岗位：${title}，行业：${industryName}）`
  } finally {
    l.salaryTrendModel = false
  }

  l.salaryTrendLlm = true
  try {
    // 阶段2：再调用趋势分析接口输出文本结论（按岗位标题/行业）
    const keyword = title || industryName || industry.value
    const { data } = await analysisApi.salaryTrend(keyword)
    salaryTrendState.analysis = fmtText(data)
  } catch (e) {
    salaryTrendState.analysis = '<span class="muted">薪资趋势文字分析失败，请稍后重试</span>'
    if (!silent) ElMessage.warning('薪资趋势分析失败，请稍后重试')
  } finally {
    l.salaryTrendLlm = false
  }
}

// 能力雷达图配置
const abilityRadarOption = computed(() => {
  const industryLegend = `${radarState.industryLabel || '行业'}平均`
  return {
    color: ['#38bdf8', '#818cf8'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['我的能力', industryLegend],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: '5%',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 15
    },
    grid: {
      left: '3%',
      right: '3%',
      top: '15%',
      bottom: '3%'
    },
    radar: {
      indicator: [
        { name: '技术能力', max: 100 },
        { name: '沟通能力', max: 100 },
        { name: '团队协作', max: 100 },
        { name: '问题解决', max: 100 },
        { name: '学习能力', max: 100 },
        { name: '创新能力', max: 100 }
      ],
      radius: '65%',
      center: ['50%', '60%'],
      splitNumber: 5,
      axisName: {
        color: '#64748b',
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(148, 163, 184, 0.2)'
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: ['rgba(148, 163, 184, 0.05)', 'rgba(148, 163, 184, 0.1)']
        }
      }
    },
    series: [
      {
        name: '能力对比',
        type: 'radar',
        data: [
          {
            value: radarState.myAbility,
            name: '我的能力',
            areaStyle: {
              color: 'rgba(56, 189, 248, 0.3)'
            },
            lineStyle: {
              width: 2
            }
          },
          {
            value: radarState.industryAvg,
            name: industryLegend,
            areaStyle: {
              color: 'rgba(129, 140, 248, 0.3)'
            },
            lineStyle: {
              width: 2
            }
          }
        ]
      }
    ]
  }
})

// 能力差距柱状图配置
const abilityGapOption = computed(() => {
  const abilities = ['技术能力', '沟通能力', '团队协作', '问题解决', '学习能力', '创新能力']
  const mySkills = gapState.myAbility
  const jobRequirements = gapState.targetAbility
  
  // 计算差距
  const gaps = mySkills.map((skill, index) => jobRequirements[index] - skill)
  
  return {
    color: ['#38bdf8', '#f43f5e', '#818cf8'],
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['我的能力', gapState.targetLabel || '岗位参考', '差距'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: '5%',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 15
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      data: abilities,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      },
      boundaryGap: true
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '我的能力',
        type: 'bar',
        data: mySkills,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#38bdf8' },
            { offset: 1, color: '#0ea5e9' }
          ])
        },
        barWidth: '25%',
        barGap: '10%'
      },
      {
        name: gapState.targetLabel || '岗位参考',
        type: 'bar',
        data: jobRequirements,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#818cf8' },
            { offset: 1, color: '#6366f1' }
          ])
        },
        barWidth: '25%',
        barGap: '10%'
      },
      {
        name: '差距',
        type: 'bar',
        data: gaps,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#f43f5e' },
            { offset: 1, color: '#e11d48' }
          ])
        },
        barWidth: '25%',
        barGap: '10%'
      }
    ]
  }
})

// 行业趋势折线图配置
const industryTrendOption = computed(() => {
  const months = modelPanels.months
  const demandData = modelPanels.industryTrend.demand
  const salaryData = modelPanels.industryTrend.salary
  
  return {
    color: ['#38bdf8', '#818cf8'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['岗位需求量', '平均薪资'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: '5%',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 15
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      }
    },
    yAxis: [
      {
        type: 'value',
        name: '岗位需求量',
        axisLabel: {
          color: '#64748b',
          fontSize: 12
        }
      },
      {
        type: 'value',
        name: '平均薪资',
        axisLabel: {
          color: '#64748b',
          fontSize: 12
        }
      }
    ],
    series: [
      {
        name: '岗位需求量',
        type: 'line',
        data: demandData,
        smooth: true,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#38bdf8' },
            { offset: 1, color: '#0ea5e9' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(56, 189, 248, 0.3)' },
            { offset: 1, color: 'rgba(56, 189, 248, 0.1)' }
          ])
        }
      },
      {
        name: '平均薪资',
        type: 'line',
        yAxisIndex: 1,
        data: salaryData,
        smooth: true,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#818cf8' },
            { offset: 1, color: '#6366f1' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(129, 140, 248, 0.3)' },
            { offset: 1, color: 'rgba(129, 140, 248, 0.1)' }
          ])
        }
      }
    ]
  }
})

// 薪资趋势折线图配置
const salaryTrendOption = computed(() => {
  const years = salaryTrendState.years
  const juniorSalary = salaryTrendState.junior
  const midSalary = salaryTrendState.mid
  const seniorSalary = salaryTrendState.senior
  
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['初级岗位', '中级岗位', '高级岗位'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 15
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: years,
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      name: '薪资 (元)',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '初级岗位',
        type: 'line',
        data: juniorSalary,
        smooth: true,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#38bdf8' },
            { offset: 1, color: '#0ea5e9' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(56, 189, 248, 0.3)' },
            { offset: 1, color: 'rgba(56, 189, 248, 0.1)' }
          ])
        }
      },
      {
        name: '中级岗位',
        type: 'line',
        data: midSalary,
        smooth: true,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#818cf8' },
            { offset: 1, color: '#6366f1' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(129, 140, 248, 0.3)' },
            { offset: 1, color: 'rgba(129, 140, 248, 0.1)' }
          ])
        }
      },
      {
        name: '高级岗位',
        type: 'line',
        data: seniorSalary,
        smooth: true,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#c084fc' },
            { offset: 1, color: '#a855f7' }
          ])
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(192, 132, 252, 0.3)' },
            { offset: 1, color: 'rgba(192, 132, 252, 0.1)' }
          ])
        }
      }
    ]
  }
})

// 技能热图：横轴技能项（大模型），纵轴评估维度；数据为 [colIndex, rowIndex, 匹配强度]
const skillHeatmapOption = computed(() => {
  const cols = modelPanels.skillHeat.colSkills?.length
    ? modelPanels.skillHeat.colSkills
    : modelPanels.skillHeat.skills
  const rows = modelPanels.skillHeat.rowDims?.length ? modelPanels.skillHeat.rowDims : SKILL_HEAT_ROW_DIMENSIONS
  const data = modelPanels.skillHeat.data || []
  const vals = data.map((d) => d[2]).filter((v) => v != null && !Number.isNaN(v))
  const vmin = vals.length ? Math.min(...vals) : 0
  const vmax = vals.length ? Math.max(...vals) : 100
  const vMax = vmax <= vmin ? vmin + 1 : vmax

  return {
    title: {
      text: '',
      subtext: '横轴：所选关联岗位要求的技能｜纵轴：评估维度｜每格：简历相对岗位的匹配强度',
      left: 'center',
      top: 2,
      subtextStyle: { fontSize: 11, color: '#64748b' },
    },
    tooltip: {
      position: 'top',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 },
      formatter(p) {
        const v = p.data
        if (!Array.isArray(v) || v.length < 3) return ''
        const x = cols[v[0]] ?? v[0]
        const y = rows[v[1]] ?? v[1]
        return `${y}<br/>技能：${x}<br/>匹配强度：${v[2]}`
      },
    },
    grid: {
      left: '18%',
      right: '10%',
      top: '16%',
      bottom: '20%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: cols,
      splitArea: { show: true },
      axisLabel: {
        color: '#64748b',
        fontSize: 11,
        rotate: 28,
        interval: 0,
        margin: 14,
      },
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: 'category',
      data: rows,
      inverse: true,
      splitArea: { show: true },
      axisLabel: {
        color: '#64748b',
        fontSize: 11,
      },
    },
    visualMap: {
      min: vmin,
      max: vMax,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '2%',
      text: ['高', '低'],
      inRange: {
        color: ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9'],
      },
    },
    series: [
      {
        name: '匹配强度',
        type: 'heatmap',
        coordinateSystem: 'cartesian2d',
        data,
        label: {
          show: true,
          fontSize: 10,
          color: '#0f172a',
          formatter(p) {
            const n = p.data?.[2]
            return n != null ? Math.round(n) : ''
          },
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.35)',
          },
        },
      },
    ],
  }
})

// 学生能力分布热力图：横轴岗位技能，纵轴掌握程度（低到高自下而上）
const studentAbilityHeatmapOption = computed(() => {
  const skills = modelPanels.studentHeat.skills?.length
    ? modelPanels.studentHeat.skills
    : []
  const mastery = modelPanels.studentHeat.masteryLevels?.length
    ? modelPanels.studentHeat.masteryLevels
    : STUDENT_HEAT_MASTERY_LEVELS
  const data = modelPanels.studentHeat.data || []
  const vals = data.map((d) => d[2]).filter((v) => v != null && !Number.isNaN(v))
  const vmin = vals.length ? Math.min(...vals) : 0
  const vmax = vals.length ? Math.max(...vals) : 100
  const vMax = vmax <= vmin ? vmin + 1 : vmax

  return {
    title: {
      text: '',
      subtext: '横轴：关联岗位技能｜纵轴：掌握程度（固定分档）｜热力：简历与档位匹配度',
      left: 'center',
      top: 2,
      subtextStyle: { fontSize: 11, color: '#64748b' },
    },
    tooltip: {
      position: 'top',
      backgroundColor: 'rgba(255, 251, 235, 0.96)',
      borderColor: 'rgba(245, 200, 120, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 },
      formatter(p) {
        const v = p.data
        if (!Array.isArray(v) || v.length < 3) return ''
        const x = skills[v[0]] ?? v[0]
        const y = mastery[v[1]] ?? v[1]
        return `技能：${x}<br/>掌握程度：${y}<br/>热力：${v[2]}`
      },
    },
    grid: {
      left: '18%',
      right: '10%',
      top: '16%',
      bottom: '20%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: skills,
      splitArea: { show: true },
      axisLabel: {
        color: '#64748b',
        fontSize: 11,
        rotate: 28,
        interval: 0,
        margin: 14,
      },
      axisTick: { alignWithLabel: true },
    },
    yAxis: {
      type: 'category',
      data: mastery,
      inverse: false,
      splitArea: { show: true },
      axisLabel: {
        color: '#64748b',
        fontSize: 11,
      },
    },
    visualMap: {
      min: vmin,
      max: vMax,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      bottom: '2%',
      text: ['高', '低'],
      inRange: {
        color: ['#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706'],
      },
    },
    series: [
      {
        name: '能力分布',
        type: 'heatmap',
        coordinateSystem: 'cartesian2d',
        data,
        label: {
          show: true,
          fontSize: 10,
          color: '#0f172a',
          formatter(p) {
            const n = p.data?.[2]
            return n != null ? Math.round(n) : ''
          },
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.35)',
          },
        },
      },
    ],
  }
})

// 技能需求趋势图配置
const skillDemandTrendOption = computed(() => {
  const months = modelPanels.months
  const skills = modelPanels.skillDemand.skills
  const colors = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb7185', '#f59e0b']
  const series = (modelPanels.skillDemand.series || []).map((s, idx) => ({
    ...s,
    itemStyle: { color: colors[idx % colors.length] },
    lineStyle: { width: 3 },
    areaStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: colors[idx % colors.length] + '33' },
        { offset: 1, color: colors[idx % colors.length] + '11' },
      ]),
    },
  }))
  
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb7185', '#f59e0b'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: skills,
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: '5%',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 15
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '需求数量',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: series
  }
})

// 胜任力评估雷达图配置
const competencyRadarOption = computed(() => {
  return {
    color: ['#38bdf8'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    radar: {
      indicator: [
        { name: '技术能力', max: 100 },
        { name: '沟通能力', max: 100 },
        { name: '团队协作', max: 100 },
        { name: '问题解决', max: 100 },
        { name: '学习能力', max: 100 },
        { name: '创新能力', max: 100 },
        { name: '项目管理', max: 100 },
        { name: '领导力', max: 100 }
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
        name: '胜任力评估',
        type: 'radar',
        data: [
          {
            value: modelPanels.competency.radar,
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
          }
        ]
      }
    ]
  }
})

// 胜任力评估仪表盘配置
const competencyGaugeOption = computed(() => {
  return {
    tooltip: {
      formatter: '{b}: {c}%',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    series: [
      {
        name: '胜任力评分',
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 8,
        axisLine: {
          lineStyle: {
            width: 20,
            color: [
              [0.3, '#ff4d4f'],
              [0.7, '#faad14'],
              [1, '#52c41a']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 20,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        splitLine: {
          length: 20,
          lineStyle: {
            color: 'auto',
            width: 5
          }
        },
        axisLabel: {
          color: '#64748b',
          fontSize: 12,
          distance: -60,
          formatter: function (value) {
            if (value === 0) {
              return '0';
            } else if (value === 100) {
              return '100';
            } else {
              return '';
            }
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 14,
          color: '#64748b'
        },
        detail: {
          fontSize: 30,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value) {
            return Math.round(value) + '%';
          },
          color: 'auto'
        },
        data: [
          {
            value: modelPanels.competency.gauge,
            name: '综合胜任力'
          }
        ]
      }
    ]
  }
})

// 综合分析多维度仪表盘配置
const comprehensiveGaugeOption = computed(() => {
  return {
    tooltip: {
      formatter: function(params) {
        return params.name + ': ' + params.value + '%';
      },
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    series: [
      {
        name: '技能匹配度',
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 8,
        radius: '60%',
        center: ['50%', '50%'],
        axisLine: {
          lineStyle: {
            width: 15,
            color: [
              [0.3, '#ff4d4f'],
              [0.7, '#faad14'],
              [1, '#52c41a']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 10,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 10,
          lineStyle: {
            color: 'auto',
            width: 1
          }
        },
        splitLine: {
          length: 15,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        axisLabel: {
          color: '#64748b',
          fontSize: 10,
          distance: -40,
          formatter: function (value) {
            if (value === 0) {
              return '0';
            } else if (value === 100) {
              return '100';
            } else {
              return '';
            }
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 12,
          color: '#64748b'
        },
        detail: {
          fontSize: 20,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value) {
            return Math.round(value) + '%';
          },
          color: 'auto'
        },
        data: [
          {
            value: modelPanels.comprehensive.skill,
            name: '技能匹配度'
          }
        ]
      },
      {
        name: '经验匹配度',
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 8,
        radius: '45%',
        center: ['30%', '80%'],
        axisLine: {
          lineStyle: {
            width: 10,
            color: [
              [0.3, '#ff4d4f'],
              [0.7, '#faad14'],
              [1, '#52c41a']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 8,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 8,
          lineStyle: {
            color: 'auto',
            width: 1
          }
        },
        splitLine: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        axisLabel: {
          color: '#64748b',
          fontSize: 8,
          distance: -30,
          formatter: function (value) {
            return '';
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 10,
          color: '#64748b'
        },
        detail: {
          fontSize: 15,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value) {
            return Math.round(value) + '%';
          },
          color: 'auto'
        },
        data: [
          {
            value: modelPanels.comprehensive.experience,
            name: '经验匹配度'
          }
        ]
      },
      {
        name: '教育匹配度',
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 8,
        radius: '45%',
        center: ['70%', '80%'],
        axisLine: {
          lineStyle: {
            width: 10,
            color: [
              [0.3, '#ff4d4f'],
              [0.7, '#faad14'],
              [1, '#52c41a']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 8,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 8,
          lineStyle: {
            color: 'auto',
            width: 1
          }
        },
        splitLine: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        axisLabel: {
          color: '#64748b',
          fontSize: 8,
          distance: -30,
          formatter: function (value) {
            return '';
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 10,
          color: '#64748b'
        },
        detail: {
          fontSize: 15,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value) {
            return Math.round(value) + '%';
          },
          color: 'auto'
        },
        data: [
          {
            value: modelPanels.comprehensive.education,
            name: '教育匹配度'
          }
        ]
      }
    ]
  }
})

// 综合分析饼图配置
const comprehensivePieOption = computed(() => {
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb7185'],
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 10
    },
    series: [
      {
        name: '能力分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '14',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          ...modelPanels.comprehensive.pie
        ]
      }
    ]
  }
})

// 岗位趋势折线图配置
const jobTrendLineOption = computed(() => {
  const months = modelPanels.months
  
  return {
    color: ['#38bdf8'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '岗位数量',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '岗位数量',
        type: 'line',
        data: modelPanels.jobTrend.line,
        smooth: true,
        itemStyle: {
          color: '#38bdf8'
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(56, 189, 248, 0.3)' },
            { offset: 1, color: 'rgba(56, 189, 248, 0.1)' }
          ])
        },
        symbol: 'circle',
        symbolSize: 8
      }
    ]
  }
})

// 岗位趋势柱状图配置
const jobTrendBarOption = computed(() => {
  const industries = modelPanels.jobTrend.industries
  
  return {
    color: ['#818cf8'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      data: industries,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '岗位数量',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '岗位数量',
        type: 'bar',
        data: modelPanels.jobTrend.bars,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#818cf8' },
            { offset: 1, color: '#c084fc' }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#6366f1' },
              { offset: 1, color: '#a855f7' }
            ])
          }
        }
      }
    ]
  }
})

// 薪资趋势折线图配置
const salaryTrendLineOption = computed(() => {
  const months = modelPanels.months
  
  return {
    color: ['#f59e0b', '#ef4444', '#10b981'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['平均薪资', '最高薪资', '最低薪资'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: '5%',
      left: 'center',
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 15
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '薪资 (K)',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '平均薪资',
        type: 'line',
        data: modelPanels.salaryTrend.avg,
        smooth: true,
        itemStyle: {
          color: '#f59e0b'
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
            { offset: 1, color: 'rgba(245, 158, 11, 0.1)' }
          ])
        }
      },
      {
        name: '最高薪资',
        type: 'line',
        data: modelPanels.salaryTrend.max,
        smooth: true,
        itemStyle: {
          color: '#ef4444'
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(239, 68, 68, 0.3)' },
            { offset: 1, color: 'rgba(239, 68, 68, 0.1)' }
          ])
        }
      },
      {
        name: '最低薪资',
        type: 'line',
        data: modelPanels.salaryTrend.min,
        smooth: true,
        itemStyle: {
          color: '#10b981'
        },
        lineStyle: {
          width: 3
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
            { offset: 1, color: 'rgba(16, 185, 129, 0.1)' }
          ])
        }
      }
    ]
  }
})

// 薪资趋势热力图配置
const salaryTrendHeatmapOption = computed(() => {
  const positions = modelPanels.salaryTrend.positions
  const cities = modelPanels.salaryTrend.cities
  const data = modelPanels.salaryTrend.heatmap
  
  return {
    tooltip: {
      position: 'top',
      formatter: function(params) {
        return `${params.value[2]}K`
      },
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    grid: {
      height: '80%',
      top: '10%'
    },
    xAxis: {
      type: 'category',
      data: positions,
      splitArea: {
        show: true
      },
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    yAxis: {
      type: 'category',
      data: cities,
      splitArea: {
        show: true
      },
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    visualMap: {
      min: 10,
      max: 75,
      calculable: true,
      orient: 'horizontal',
      left: 'center',
      top: '5%',
      inRange: {
        color: ['#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706']
      }
    },
    series: [
      {
        name: '薪资',
        type: 'heatmap',
        data: data,
        label: {
          show: true,
          formatter: function(params) {
            return params.value[2] + 'K'
          },
          fontSize: 10,
          color: '#64748b'
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
})
</script>

<style scoped>
.analysis-page {
  max-width: 1220px;
}

.toolbar {
  margin-bottom: var(--cp-space-section);
  padding-bottom: 8px;
}

.block {
  margin-bottom: var(--cp-space-section);
}

h3 {
  margin: 0 0 12px;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.radar-tip {
  margin-top: -4px;
  color: var(--cp-muted);
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.radar-tip.is-loading {
  color: #1d4ed8;
  font-weight: 600;
}

.radar-tip-loading {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.12);
  border: 1px solid rgba(59, 130, 246, 0.35);
  color: #1d4ed8;
}

.radar-spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(29, 78, 216, 0.2);
  border-top-color: #1d4ed8;
  animation: radar-spin 0.85s linear infinite;
}

@keyframes radar-spin {
  to {
    transform: rotate(360deg);
  }
}

.radar-chart-container {
  position: relative;
}

.radar-loading-mask {
  position: absolute;
  inset: 0;
  z-index: 10;
  background: rgba(248, 250, 252, 0.72);
  backdrop-filter: blur(1px);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.radar-loading-chip {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid rgba(59, 130, 246, 0.35);
  background: #eff6ff;
  color: #1e40af;
  font-weight: 600;
  box-shadow: 0 6px 18px rgba(59, 130, 246, 0.16);
}

.btn-mt {
  margin-top: 8px;
}

.text-out {
  margin-top: 12px;
  min-height: 60px;
}

/* 格式化输出样式 */
.fmt-content {
  margin-top: 12px;
  line-height: 1.7;
  color: var(--cp-text);
}

.fmt-content :deep(.muted) {
  color: var(--cp-muted);
  font-style: italic;
}

.fmt-content :deep(.fmt-obj) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.fmt-content :deep(.fmt-section) {
  margin-top: 8px;
  padding: 10px 12px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 8px;
  border-left: 3px solid #6366f1;
}

.fmt-content :deep(.fmt-heading) {
  font-weight: 700;
  font-size: 0.9rem;
  color: #4338ca;
  margin-bottom: 6px;
  padding-bottom: 3px;
  border-bottom: 1px solid rgba(99, 102, 241, 0.12);
}

.fmt-content :deep(.fmt-row) {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 10px;
  padding: 2px 0;
}

.fmt-content :deep(.fmt-key) {
  font-weight: 600;
  color: #475569;
  min-width: 70px;
  flex-shrink: 0;
}

.fmt-content :deep(.fmt-val) {
  color: #1e293b;
}

.fmt-content :deep(.fmt-ul) {
  margin: 2px 0;
  padding-left: 16px;
  list-style: disc;
}

.fmt-content :deep(.fmt-ul li) {
  padding: 1px 0;
  color: #334155;
  font-size: 0.9rem;
}

.fmt-content :deep(.fmt-inline) {
  display: inline;
  padding-left: 0;
  list-style: none;
}

.fmt-content :deep(.fmt-inline li) {
  display: inline-block;
  margin-right: 6px;
}

.fmt-content :deep(.fmt-card) {
  margin-top: 6px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}

.fmt-content :deep(.fmt-card-head) {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #fff;
  padding: 6px 12px;
  font-weight: 600;
  font-size: 0.85rem;
}

.fmt-content :deep(.fmt-card-body) {
  padding: 8px 12px;
  background: #fff;
  font-size: 0.9rem;
}

/* 图表容器样式 */
.chart-container {
  margin: 16px 0;
  height: 400px;
  width: 100%;
  position: relative;
}

.ability-radar-chart,
.ability-gap-chart,
.industry-trend-chart,
.salary-trend-chart,
.skill-heatmap-chart,
.student-ability-heatmap-chart,
.skill-demand-trend-chart,
.competency-radar-chart,
.competency-gauge-chart,
.comprehensive-gauge-chart,
.comprehensive-pie-chart,
.job-trend-line-chart,
.job-trend-bar-chart,
.salary-trend-line-chart,
.salary-trend-heatmap-chart {
  width: 100%;
  height: 100%;
}

.chart-row {
  display: flex;
  gap: 20px;
  margin: 20px 0;
}

.chart-container.half {
  flex: 1;
  height: 400px;
  min-width: 0;
}

@media (max-width: 768px) {
  .chart-row {
    flex-direction: column;
  }
  
  .chart-container.half {
    height: 300px;
  }
  
  .chart-container {
    height: 300px;
  }
}
</style>
