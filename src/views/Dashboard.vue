<template>
  <div class="dash dash-saas page-shell">
    <section class="hero-banner">
      <div class="hero-blobs" aria-hidden="true">
        <span class="blob b1" />
        <span class="blob b2" />
        <span class="blob b3" />
      </div>
      <div class="hero-inner">
        <div class="hero-copy">
          <h1 class="hero-title">工作台</h1>
          <p class="hero-desc">概览与常用入口；数据与当前会话同步。</p>
          <div class="hero-badges">
            <span class="badge">
              <el-icon><CircleCheck /></el-icon>
              已登录
            </span>
          </div>
        </div>
        <div class="hero-progress cp-card glass lift">
          <div class="hp-head">
            <span class="hp-label">成长阶段</span>
            <span class="hp-stage">{{ stageLabel }}</span>
          </div>
          <el-progress
            :percentage="journeyPct"
            :stroke-width="10"
            striped
            striped-flow
            :duration="journeyFlowDuration"
            color="#38bdf8"
          />
        </div>
      </div>
    </section>

    <el-skeleton :loading="statsLoading" animated class="sk-block">
      <template #template>
        <div class="sk-row">
          <el-skeleton-item v-for="n in skCount" :key="n" class="sk-card" variant="rect" />
        </div>
      </template>
      <template #default>
        <el-row :gutter="20" class="stat-row">
          <el-col v-if="isAdmin" :xs="24" :sm="12" :md="6">
            <div class="stat-card cp-card glass lift">
              <div class="stat-icon">
                <el-icon :size="22"><User /></el-icon>
              </div>
              <div>
                <div class="stat-value">{{ stats.students }}</div>
                <div class="stat-label">学生档案</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="isAdmin ? 6 : 8">
            <div class="stat-card cp-card glass lift">
              <div class="stat-icon">
                <el-icon :size="22"><Briefcase /></el-icon>
              </div>
              <div>
                <div class="stat-value">{{ stats.jobs }}</div>
                <div class="stat-label">岗位条目</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="isAdmin ? 6 : 8">
            <div class="stat-card cp-card glass lift">
              <div class="stat-icon">
                <el-icon :size="22"><Cpu /></el-icon>
              </div>
              <div>
                <div class="stat-value stat-ellipsis" :title="stats.aiStatus">{{ stats.aiStatus }}</div>
                <div class="stat-label">服务状态</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="24" :sm="12" :md="isAdmin ? 6 : 8">
            <div class="stat-card cp-card glass lift">
              <div class="stat-icon">
                <el-icon :size="22"><CircleCheck /></el-icon>
              </div>
              <div>
                <div class="stat-value">{{ auth.userInfo?.username }}</div>
                <div class="stat-label">当前用户</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </template>
    </el-skeleton>

    <el-row :gutter="20" class="row-charts">
      <el-col :xs="24" :lg="14">
        <div class="cp-card glass lift section-card">
          <div class="section-head">
            <h3>能力雷达</h3>
            <span class="section-sub">多维度能力分布</span>
          </div>
          <DashboardRadarChart :values="radarValues" :is-admin="isAdmin" />
        </div>
      </el-col>
      <el-col :xs="24" :lg="10">
        <div class="cp-card glass lift section-card">
          <div class="section-head">
            <h3>系统概览</h3>
            <span class="section-sub">数据分布情况</span>
          </div>
          <div class="chart-container">
            <VChart class="system-overview-chart" :option="systemOverviewOption" autoresize />
          </div>
        </div>
      </el-col>

    </el-row>

    <el-row :gutter="20" class="row-charts">
      <el-col :xs="24" :lg="24">
        <div class="cp-card glass lift section-card">
          <div class="section-head">
            <h3>提示</h3>
          </div>
          <ul class="tips">
            <li>简历在「简历中心」上传，系统关联当前账号。</li>
            <li>「AI 助手」支持连续对话；「模拟面试」基于简历进行问答。</li>
            <li v-if="isAdmin">管理员可在「岗位管理」发布岗位。</li>
            <li>报告可在「报告中心」生成与导出。</li>
          </ul>
        </div>
      </el-col>
    </el-row>

    <div class="cp-card glass lift section-card quick-wrap">
      <div class="section-head">
        <h3>常用入口</h3>
      </div>
      <div class="quick-grid">
        <router-link
          v-for="q in quick"
          :key="q.to"
          :to="q.to"
          class="quick-item"
          :class="quickRouteClass(q.to)"
        >
          <span class="qi-icon">
            <el-icon :size="22"><component :is="q.icon" /></el-icon>
          </span>
          <span class="qi-text">{{ q.label }}</span>
          <el-icon class="qi-arrow" :size="16"><ArrowRight /></el-icon>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, onMounted, reactive, ref } from 'vue'
import {
  User,
  Briefcase,
  Cpu,
  Connection,
  Document,
  Notebook,
  DataAnalysis,
  Guide,
  CircleCheck,
  Microphone,
  ArrowRight,
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { studentsApi } from '@/api/students'
import { jobsApi } from '@/api/jobs'
import { aiApi } from '@/api/ai'
import { use, init } from 'echarts/core'
import { PieChart, LineChart, BarChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([
  PieChart,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  CanvasRenderer
])

const DashboardRadarChart = defineAsyncComponent(() =>
  import('@/components/charts/DashboardRadarChart.vue'),
)

const auth = useAuthStore()
const isAdmin = computed(() => auth.isAdmin)
const statsLoading = ref(true)

const stats = reactive({
  students: '—',
  jobs: '—',
  aiStatus: '加载中',
})

const skCount = computed(() => (isAdmin.value ? 4 : 3))

const jobNum = computed(() => {
  const j = stats.jobs
  const n = typeof j === 'number' ? j : parseInt(String(j), 10)
  return Number.isFinite(n) ? n : 0
})

const studentNum = computed(() => {
  const s = stats.students
  const n = typeof s === 'number' ? s : parseInt(String(s), 10)
  return Number.isFinite(n) ? n : 0
})

const journeyPct = computed(() => {
  // 新用户成长阶段逻辑：基于用户自身行为，而不是系统数据
  // 初始值为0，随着用户使用系统功能逐渐增加
  // 这里使用模拟数据，实际应从用户行为数据中计算
  return 10 // 新用户初始为10%
})

const journeyFlowDuration = computed(() => (statsLoading.value ? 2 : 5))

const stageLabel = computed(() => {
  const p = journeyPct.value
  if (p < 25) return 'V1 起步'
  if (p < 50) return 'V2 探索'
  if (p < 75) return 'V3 进阶'
  if (p < 92) return 'V4 精进'
  return 'V5 卓越'
})

// 普通用户的个人能力数据
const userAbilityData = reactive({
  learning: 85,
  innovation: 80,
  teamwork: 90,
  communication: 85,
  professional: 82,
  project: 78,
  internship: 75,
  academic: 80
})

const radarValues = computed(() => {
  // 管理员显示系统统计数据
  if (isAdmin.value) {
    const j = jobNum.value
    const s = studentNum.value
    const ai =
      stats.aiStatus === '加载中'
        ? 50
        : stats.aiStatus === '—' || stats.aiStatus === '不可用'
          ? 38
          : 88
    return [
      Math.min(100, Math.round(58 + Math.min(28, j * 1.8))),
      Math.min(100, Math.round(52 + Math.min(32, j * 2.1))),
      ai,
      Math.min(100, Math.round(48 + Math.min(36, s * 2.5))),
      Math.min(100, Math.round(55 + Math.min(30, (j + s) * 0.65))),
    ]
  } else {
    // 普通用户显示个人能力数据
    return [
      userAbilityData.learning,
      userAbilityData.innovation,
      userAbilityData.teamwork,
      userAbilityData.communication,
      userAbilityData.professional,
      userAbilityData.project,
      userAbilityData.internship,
      userAbilityData.academic
    ]
  }
})

const systemOverviewOption = computed(() => {
  return {
    color: ['#38bdf8', '#8b5cf6', '#10b981', '#f59e0b'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['岗位数量', '学生档案', '生成报告', '模拟面试'],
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
    series: [
      {
        name: '系统数据',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '60%'],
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
            fontSize: '16',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          {
            value: jobNum.value,
            name: '岗位数量',
            itemStyle: {
              color: '#38bdf8'
            }
          },
          {
            value: studentNum.value,
            name: '学生档案',
            itemStyle: {
              color: '#8b5cf6'
            }
          },
          {
            value: 10, // 模拟报告数量
            name: '生成报告',
            itemStyle: {
              color: '#10b981'
            }
          },
          {
            value: 5, // 模拟面试次数
            name: '模拟面试',
            itemStyle: {
              color: '#f59e0b'
            }
          }
        ]
      }
    ]
  }
})

const quick = computed(() => {
  const base = [
    { to: '/jobs', label: auth.isAdmin ? '岗位管理' : '岗位浏览', icon: Briefcase },
    { to: '/matching', label: '人岗匹配', icon: Connection },
    { to: '/resume', label: '简历中心', icon: Document },
    { to: '/analysis', label: '能力分析', icon: DataAnalysis },
    { to: '/career', label: '职业规划', icon: Guide },
    { to: '/reports', label: '报告中心', icon: Notebook },
    { to: '/ai', label: 'AI 助手', icon: Cpu },
    { to: '/interview', label: '模拟面试', icon: Microphone },
  ]
  if (auth.isAdmin) {
    return [{ to: '/students', label: '学生档案', icon: User }, ...base]
  }
  return base
})

const QUICK_ROUTE_CLASS = {
  '/students': 'quick-route--students',
  '/jobs': 'quick-route--jobs',
  '/matching': 'quick-route--matching',
  '/resume': 'quick-route--resume',
  '/analysis': 'quick-route--analysis',
  '/career': 'quick-route--career',
  '/reports': 'quick-route--reports',
  '/ai': 'quick-route--ai',
  '/interview': 'quick-route--interview',
}

function quickRouteClass(to) {
  return QUICK_ROUTE_CLASS[to] || ''
}

onMounted(async () => {
  // 确保 token 存在后再发送需要认证的请求
  if (!auth.isAuthenticated) {
    statsLoading.value = false
    return
  }

  try {
    // 公开接口，不需要认证
    const jobsReq = jobsApi.list().catch(() => ({ data: [] }))
    const aiReq = aiApi.status().catch(() => ({ data: '不可用' }))
    
    if (auth.isAdmin) {
      const [s, j, ai] = await Promise.all([
        studentsApi.list().catch(() => ({ data: [] })),
        jobsReq,
        aiReq
      ])
      stats.students = Array.isArray(s.data) ? s.data.length : '—'
      stats.jobs = Array.isArray(j.data) ? j.data.length : '—'
      stats.aiStatus = typeof ai.data === 'string' ? ai.data.slice(0, 28) : 'OK'
    } else {
      const [j, ai] = await Promise.all([jobsReq, aiReq])
      stats.students = '—'
      stats.jobs = Array.isArray(j.data) ? j.data.length : '—'
      stats.aiStatus = typeof ai.data === 'string' ? ai.data.slice(0, 28) : 'OK'
    }
  } catch (e) {
    console.error('[Dashboard] 加载数据失败:', e)
    stats.aiStatus = '—'
  } finally {
    statsLoading.value = false
  }
})
</script>

<style scoped>
.hero-banner {
  position: relative;
  border-radius: var(--cp-radius);
  padding: clamp(22px, 3vw, 32px);
  margin-bottom: var(--cp-space-section);
  overflow: hidden;
  /* 工作台：#E1F5FE Aurora 雾面 + 中心柔光 */
  background:
    radial-gradient(ellipse 90% 75% at 50% 28%, rgba(255, 255, 255, 0.55) 0%, transparent 52%),
    linear-gradient(165deg, var(--cp-aurora-soft) 0%, var(--cp-aurora) 42%, var(--cp-aurora-deep) 100%);
  border: 1px solid rgba(125, 200, 230, 0.45);
  box-shadow:
    0 8px 32px rgba(56, 189, 248, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
}

.hero-blobs {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(48px);
  opacity: 0.42;
  animation: float 14s ease-in-out infinite;
}

.blob.b1 {
  width: 180px;
  height: 180px;
  background: rgba(186, 230, 253, 0.45);
  top: -40px;
  right: 8%;
}

.blob.b2 {
  width: 120px;
  height: 120px;
  background: rgba(125, 211, 252, 0.28);
  bottom: -20px;
  left: 12%;
  animation-delay: -4s;
}

.blob.b3 {
  width: 90px;
  height: 90px;
  background: rgba(224, 242, 254, 0.5);
  top: 30%;
  left: 40%;
  animation-delay: -7s;
}

@keyframes float {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(12px, -10px) scale(1.05);
  }
}

.hero-inner {
  position: relative;
  display: grid;
  grid-template-columns: 1fr minmax(220px, 300px);
  gap: 24px;
  align-items: center;
  z-index: 1;
}

@media (max-width: 900px) {
  .hero-inner {
    grid-template-columns: 1fr;
  }
}

.hero-title {
  margin: 0 0 8px;
  font-size: clamp(1.45rem, 3vw, 1.75rem);
  font-weight: 700;
  letter-spacing: -0.04em;
  color: var(--cp-text);
}

.hero-desc {
  margin: 0 0 16px;
  color: var(--cp-muted);
  font-size: 0.95rem;
  line-height: 1.55;
  max-width: 48ch;
}

.hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #475569;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.75) 0%, var(--cp-aurora) 100%);
  border: 1px solid rgba(125, 200, 230, 0.4);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.hero-progress {
  padding: 18px 20px !important;
}

.hp-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12px;
}

.hp-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--cp-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.hp-stage {
  font-weight: 700;
  font-size: 1.05rem;
  color: #5b6b8a;
}

/* 统计卡 / 成长阶段 / 能力雷达 / 提示 / 常用入口容器：统一 Aurora #E1F5FE */
.glass {
  background:
    radial-gradient(ellipse 85% 70% at 50% 0%, rgba(255, 255, 255, 0.5) 0%, transparent 55%),
    linear-gradient(165deg, var(--cp-aurora-soft) 0%, var(--cp-aurora) 45%, var(--cp-aurora-deep) 100%) !important;
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(125, 200, 230, 0.42) !important;
  box-shadow:
    0 4px 24px rgba(56, 189, 248, 0.07),
    inset 0 1px 0 rgba(255, 255, 255, 0.55) !important;
}

.sk-block {
  width: 100%;
  --el-skeleton-color: var(--cp-aurora-deep);
  --el-skeleton-to-color: var(--cp-aurora);
}

.sk-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 8px;
}

.sk-card {
  height: 102px;
  border-radius: var(--cp-radius);
}

.stat-row {
  margin-bottom: 8px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
  min-height: 100px;
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.65) 0%, transparent 48%),
    linear-gradient(145deg, #f0fbff 0%, var(--cp-aurora) 48%, var(--cp-aurora-deep) 100%);
  color: #5b6e8a;
  border: 1px solid rgba(125, 200, 230, 0.5);
  box-shadow:
    0 2px 12px rgba(56, 189, 248, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--cp-text);
}

.stat-ellipsis {
  font-size: 1rem;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-label {
  color: var(--cp-muted);
  font-size: 0.84rem;
  margin-top: 2px;
}

.row-charts {
  margin-bottom: var(--cp-space-section);
}

.section-card {
  height: 100%;
  min-height: 120px;
}

.section-head {
  margin-bottom: 8px;
}

.section-head h3 {
  margin: 0 0 4px;
  font-size: 1.05rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.section-sub {
  font-size: 0.8rem;
  color: var(--cp-muted);
}

.tips-card .tips {
  margin: 8px 0 0;
}

.tips {
  padding-left: 20px;
  color: var(--cp-muted);
  line-height: 1.75;
  font-size: 0.9rem;
}

.quick-wrap {
  margin-top: 4px;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 14px;
  margin-top: 8px;
}

/* 整卡浅色渐变由 nav-palette.css 按路由语义绑定，与侧栏一一对应 */
.quick-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 18px;
  text-decoration: none;
  color: #1e293b;
  font-weight: 650;
  font-size: 0.92rem;
  border: 1px solid rgba(255, 255, 255, 0.9);
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
  transition: box-shadow 0.2s ease;
}

.quick-item:hover {
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.07);
}

.qi-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(8px);
  flex-shrink: 0;
  z-index: 1;
  border: 1px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.qi-text {
  flex: 1;
  z-index: 1;
}

.qi-arrow {
  color: #94a3b8;
  opacity: 0.65;
  transform: translateX(0);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    color 0.2s ease;
  z-index: 1;
}

.quick-item:hover .qi-arrow {
  opacity: 1;
  color: #64748b;
}
/* 图表容器样式 */
.chart-container {
  margin: 16px 0;
  height: 400px;
  width: 100%;
  position: relative;
}

.system-overview-chart {
  width: 100%;
  height: 100%;
}

@media (max-width: 768px) {
  .chart-container {
    height: 300px;
  }
}
</style>
