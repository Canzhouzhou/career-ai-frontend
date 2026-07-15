<template>
  <div class="career-page page-shell">
    <h1 class="page-title">职业规划</h1>
    <p class="page-desc">路径、成长计划与进度评估均针对当前登录账号。</p>

    <el-tabs v-model="tab" class="tabs">
      <el-tab-pane label="发展路径" name="path">
        <el-button type="primary" :loading="load.path" @click="loadPath">生成路径</el-button>
        <div class="cp-card block">
          <div class="fmt-content" v-html="text.path"></div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="成长计划" name="growth">
        <el-form label-position="top" class="narrow-form">
          <el-form-item label="目标职位"><el-input v-model="growth.targetPosition" /></el-form-item>
          <el-form-item label="目标行业"><el-input v-model="growth.targetIndustry" /></el-form-item>
          <el-form-item label="期望薪资"><el-input v-model="growth.targetSalary" placeholder="选填" /></el-form-item>
          <el-form-item label="目标公司类型"><el-input v-model="growth.targetCompanyType" placeholder="选填" /></el-form-item>
          <el-form-item label="规划年限">
            <el-input-number v-model="growth.timelineYears" :min="1" :max="30" />
          </el-form-item>
          <el-button type="primary" :loading="load.growth" @click="submitGrowth">生成成长计划</el-button>
        </el-form>
        <div class="cp-card block">
          <div class="fmt-content" v-html="text.growth"></div>
        </div>
        <div class="cp-card block">
          <h4>成长计划进度</h4>
          <div class="chart-container">
            <VChart class="growth-plan-chart" :option="growthPlanProgressOption" autoresize />
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="目标建议" name="goals">
        <el-button type="primary" :loading="load.goals" @click="loadGoals">获取建议</el-button>
        <ul v-if="goalsList.length" class="goal-list">
          <li v-for="(g, i) in goalsList" :key="i">
            <el-tag type="primary" size="small" class="goal-tag">{{ i + 1 }}</el-tag>
            {{ g }}
          </li>
        </ul>
        <p v-else class="muted">暂无数据</p>
      </el-tab-pane>

      <el-tab-pane label="瓶颈 / 进度" name="other">
        <el-space wrap>
          <el-button type="primary" :loading="load.bottleneck" @click="loadBottleneck">瓶颈分析</el-button>
          <el-button type="primary" :loading="load.progress" @click="loadProgress">进度评估</el-button>
        </el-space>
        <el-row :gutter="20" class="row-mt">
          <el-col :span="24" :md="12">
            <div class="cp-card">
              <h4>瓶颈分析</h4>
              <div class="fmt-content" v-html="text.bottleneck"></div>
              <div class="chart-container">
                <VChart class="bottleneck-chart" :option="bottleneckOption" autoresize />
              </div>
            </div>
          </el-col>
          <el-col :span="24" :md="12">
            <div class="cp-card">
              <h4>进度评估</h4>
              <div class="fmt-content" v-html="text.progress"></div>
              <div class="chart-container">
                <VChart class="progress-chart" :option="progressOption" autoresize />
              </div>
            </div>
          </el-col>
        </el-row>
      </el-tab-pane>

      <el-tab-pane label="调整计划" name="adjust">
        <el-form label-position="top" class="narrow-form">
          <el-form-item label="目标岗位">
            <el-select
              v-model="adjustJobId"
              filterable
              clearable
              placeholder="请选择岗位"
              style="width: 100%"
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
          <el-form-item label="调整原因"><el-input v-model="adjust.adjustReason" type="textarea" :rows="2" /></el-form-item>
          <el-form-item label="新时间线(月)"><el-input-number v-model="adjust.newTimeline" :min="1" /></el-form-item>
          <el-button type="primary" :loading="load.adjust" @click="submitAdjust">提交调整</el-button>
        </el-form>
        <div class="cp-card block">
          <div class="fmt-content" v-html="text.adjust"></div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { careerApi } from '@/api/career'
import { formatJobOptionLabel, jobProfileId, useJobList } from '@/composables/useJobList'
import { use, init } from 'echarts/core'
import { PieChart, LineChart, BarChart, RadarChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([
  PieChart,
  LineChart,
  BarChart,
  RadarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  CanvasRenderer
])

const { jobs, loading: jobsLoading, load: loadJobs } = useJobList()
const adjustJobId = ref(undefined)

const tab = ref('path')

const load = reactive({
  path: false,
  growth: false,
  goals: false,
  bottleneck: false,
  progress: false,
  adjust: false,
})

const text = reactive({
  path: '<span class="muted">点击「生成路径」查看。</span>',
  growth: '',
  bottleneck: '',
  progress: '',
  adjust: '',
})

const goalsList = ref([])

const growth = reactive({
  targetPosition: '',
  targetIndustry: '',
  targetSalary: '',
  targetCompanyType: '',
  timelineYears: 3,
  priority: 1,
})

const adjust = reactive({
  adjustReason: '',
  newTimeline: undefined,
})

// 图表数据
const growthPlanProgress = ref({
  stages: ['阶段1', '阶段2', '阶段3', '阶段4', '阶段5'],
  progress: [80, 60, 40, 20, 10]
})

const bottleneckData = ref({
  dimensions: ['技能', '经验', '学历', '行业知识', '软技能'],
  values: [60, 40, 80, 50, 70]
})

const progressData = ref({
  stages: ['技能提升', '项目经验', '证书获取', '网络拓展', '面试准备'],
  completed: [70, 50, 30, 40, 60]
})

// 图表配置
const growthPlanProgressOption = computed(() => {
  return {
    color: ['#38bdf8'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['完成进度'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      data: growthPlanProgress.value.stages,
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '完成进度',
        type: 'bar',
        data: growthPlanProgress.value.progress,
        itemStyle: {
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  }
})

const bottleneckOption = computed(() => {
  return {
    color: ['#8b5cf6'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['瓶颈程度'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center'
    },
    radar: {
      indicator: bottleneckData.value.dimensions.map(item => ({
        name: item,
        max: 100
      })),
      splitArea: {
        areaStyle: {
          color: ['rgba(139, 92, 246, 0.1)', 'rgba(139, 92, 246, 0.2)']
        }
      }
    },
    series: [
      {
        name: '瓶颈程度',
        type: 'radar',
        data: [
          {
            value: bottleneckData.value.values,
            name: '瓶颈程度',
            areaStyle: {
              opacity: 0.3
            }
          }
        ]
      }
    ]
  }
})

const progressOption = computed(() => {
  return {
    color: ['#10b981'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['完成度'],
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%'
    },
    xAxis: {
      type: 'category',
      data: progressData.value.stages,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: '完成度',
        type: 'line',
        data: progressData.value.completed,
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3
        },
        itemStyle: {
          borderRadius: 4
        }
      }
    ]
  }
})

onMounted(() => loadJobs())

async function loadPath() {
  load.path = true
  try {
    const { data } = await careerApi.myPath()
    text.path = fmtObj(data)
  } finally {
    load.path = false
  }
}

async function submitGrowth() {
  if (!growth.targetPosition) {
    ElMessage.warning('请填写目标职位')
    return
  }
  load.growth = true
  try {
    const { data } = await careerApi.myGrowthPlan({ ...growth })
    text.growth = fmtObj(data)
  } finally {
    load.growth = false
  }
}

async function loadGoals() {
  load.goals = true
  try {
    const { data } = await careerApi.myGoals()
    goalsList.value = data || []
  } finally {
    load.goals = false
  }
}

async function loadBottleneck() {
  load.bottleneck = true
  try {
    const { data } = await careerApi.myBottleneck()
    text.bottleneck = fmtText(data)
  } finally {
    load.bottleneck = false
  }
}

async function loadProgress() {
  load.progress = true
  try {
    const { data } = await careerApi.myProgress()
    text.progress = fmtText(data)
  } finally {
    load.progress = false
  }
}

async function submitAdjust() {
  if (adjustJobId.value == null || adjustJobId.value === '') {
    ElMessage.warning('请选择目标岗位')
    return
  }
  const jid = Number(adjustJobId.value)
  if (Number.isNaN(jid)) {
    ElMessage.warning('岗位选择无效')
    return
  }
  load.adjust = true
  try {
    const { data } = await careerApi.myAdjust({
      targetJobId: jid,
      adjustReason: adjust.adjustReason || undefined,
      newTimeline: adjust.newTimeline || undefined,
    })
    text.adjust = fmtText(data)
  } finally {
    load.adjust = false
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
  degree: '学历要求', major: '专业要求', currency: '货币', period: '周期',
  studentId: '学生ID', overallScore: '综合评分',
  overallRecommendation: '总体建议', overallRisks: '总体风险',
  skillMatch: '技能匹配', experienceMatch: '经验匹配',
  educationMatch: '学历匹配', competitivenessMatch: '竞争力匹配',
  currentRole: '当前岗位', targetRole: '目标岗位',
  stages: '发展阶段', phases: '阶段规划', verticalPath: '垂直发展路径',
  horizontalPath: '水平发展路径', timeline: '时间线',
  targetPosition: '目标职位', targetIndustry: '目标行业',
  targetSalary: '期望薪资', targetCompanyType: '目标公司类型',
  timelineYears: '规划年限', priority: '优先级',
  adjustReason: '调整原因', newTimeline: '新时间线',
}

function label(key) {
  if (KEY_MAP[key]) return KEY_MAP[key]
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())
}

function esc(s) {
  if (!s) return ''
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function fmtObj(val, depth = 0) {
  if (val == null) return '<span class="muted">暂无数据</span>'
  if (typeof val === 'string') return esc(val)
  if (typeof val === 'number' || typeof val === 'boolean') return String(val)
  if (Array.isArray(val)) {
    if (val.length === 0) return '<span class="muted">无</span>'
    if (val.every((v) => typeof v === 'string' || typeof v === 'number')) {
      return '<ul class="fmt-ul">' + val.map((v) => `<li>${esc(String(v))}</li>`).join('') + '</ul>'
    }
    return val.map((item, i) => `<div class="fmt-card"><div class="fmt-card-head">第 ${i + 1} 项</div><div class="fmt-card-body">${fmtObj(item, depth + 1)}</div></div>`).join('')
  }
  if (typeof val === 'object') {
    return '<div class="fmt-obj">' + Object.entries(val)
      .map(([k, v]) => {
        const lbl = label(k)
        if (v == null) return ''
        if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'object') {
          return `<div class="fmt-section"><div class="fmt-heading">${esc(lbl)}</div>${fmtObj(v, depth + 1)}</div>`
        }
        if (typeof v === 'object' && !Array.isArray(v)) {
          return `<div class="fmt-section"><div class="fmt-heading">${esc(lbl)}</div>${fmtObj(v, depth + 1)}</div>`
        }
        if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'string') {
          return `<div class="fmt-row"><span class="fmt-key">${esc(lbl)}</span><ul class="fmt-ul fmt-inline">${v.map((item) => `<li>${esc(String(item))}</li>`).join('')}</ul></div>`
        }
        return `<div class="fmt-row"><span class="fmt-key">${esc(lbl)}</span><span class="fmt-val">${fmtObj(v)}</span></div>`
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
</script>

<style scoped>
.career-page {
  max-width: 960px;
}

.tabs {
  border-radius: var(--cp-radius);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.9);
  background: linear-gradient(165deg, rgba(255, 255, 255, 0.95) 0%, rgba(239, 246, 255, 0.35) 50%, rgba(250, 245, 255, 0.3) 100%);
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.04);
  padding: 8px 12px 20px;
}

.block {
  margin-top: var(--cp-space-block);
}

.row-mt {
  margin-top: var(--cp-space-block);
}

.narrow-form {
  max-width: 520px;
}

.goal-list {
  margin: 16px 0 0;
  padding-left: 0;
  list-style: none;
  line-height: 1.75;
  color: var(--cp-text);
}

.goal-list li {
  padding: 8px 12px;
  margin-bottom: 6px;
  background: var(--cp-accent-soft);
  border-radius: var(--cp-radius-sm);
  display: flex;
  align-items: center;
  gap: 8px;
}

.goal-tag {
  flex-shrink: 0;
}

.muted {
  color: var(--cp-muted);
  margin-top: 12px;
}

h4 {
  margin: 0 0 10px;
  font-size: 0.95rem;
  font-weight: 600;
}

/* 格式化输出样式 */
.fmt-content {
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
  gap: 10px;
}

.fmt-content :deep(.fmt-section) {
  margin-top: 8px;
  padding: 12px 14px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 10px;
  border-left: 3px solid #6366f1;
}

.fmt-content :deep(.fmt-heading) {
  font-weight: 700;
  font-size: 0.95rem;
  color: #4338ca;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(99, 102, 241, 0.12);
}

.fmt-content :deep(.fmt-row) {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 2px 0;
}

.fmt-content :deep(.fmt-key) {
  font-weight: 600;
  color: #475569;
  min-width: 80px;
  flex-shrink: 0;
}

.fmt-content :deep(.fmt-val) {
  color: #1e293b;
}

.fmt-content :deep(.fmt-ul) {
  margin: 2px 0;
  padding-left: 18px;
  list-style: disc;
}

.fmt-content :deep(.fmt-ul li) {
  padding: 1px 0;
  color: #334155;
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
  margin-top: 8px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  overflow: hidden;
}

.fmt-content :deep(.fmt-card-head) {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #fff;
  padding: 8px 14px;
  font-weight: 600;
  font-size: 0.88rem;
}

.fmt-content :deep(.fmt-card-body) {
  padding: 10px 14px;
  background: #fff;
}
/* 图表容器样式 */
.chart-container {
  margin: 16px 0;
  height: 400px;
  width: 100%;
  position: relative;
}

.growth-plan-chart,
.bottleneck-chart,
.progress-chart {
  width: 100%;
  height: 100%;
}

@media (max-width: 768px) {
  .chart-container {
    height: 300px;
  }
}
</style>
