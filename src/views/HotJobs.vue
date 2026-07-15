<template>
  <div class="hot-jobs-page page-shell">
    <h1 class="page-title">岗位热度统计</h1>
    <p class="page-desc">查看岗位访问排行榜、单个岗位访问次数，以及缓存管理。</p>

    <div class="toolbar cp-card">
      <el-input-number v-model="limit" :min="1" :max="50" label="排行榜岗位数" />
      <el-button type="primary" :loading="refreshing" @click="refreshRanking">刷新排行</el-button>
      <el-button type="info" :loading="preheating" @click="preheatCache">预热缓存</el-button>
    </div>

    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :md="8">
        <div class="stat-card cp-card glass lift">
          <div class="stat-value">{{ stats.rankingJobs }}</div>
          <div class="stat-label">排行榜岗位数</div>
        </div>
      </el-col>
      <el-col :xs="24" :md="8">
        <div class="stat-card cp-card glass lift">
          <div class="stat-value">{{ stats.cachedProfiles }}</div>
          <div class="stat-label">已缓存画像</div>
        </div>
      </el-col>
      <el-col :xs="24" :md="8">
        <div class="stat-card cp-card glass lift">
          <div class="stat-value">{{ stats.lastPreheatTime }}</div>
          <div class="stat-label">最后预热时间</div>
        </div>
      </el-col>
    </el-row>

    <div class="cp-card glass lift section-card">
      <div class="section-head">
        <h3>岗位热度排行</h3>
        <span class="section-sub">按访问次数排序</span>
      </div>
      
      <!-- 岗位热度可视化图表 -->
      <div class="chart-container">
        <VChart class="hot-jobs-chart" :option="hotJobsChartOption" autoresize />
      </div>
      
      <!-- 岗位热度排行榜 -->
      <div class="ranking-table">
        <el-table :data="rankingList" size="small" border>
          <el-table-column label="排名" width="80">
            <template #default="{ $index }">
              <span class="rank-number">{{ $index + 1 }}</span>
            </template>
          </el-table-column>
          <el-table-column label="岗位 ID" width="100">
            <template #default="{ row }">
              {{ row.jobId }}
            </template>
          </el-table-column>
          <el-table-column label="访问次数" min-width="120">
            <template #default="{ row }">
              <div class="visit-count">
                <span class="count">{{ row.visits }}</span>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: row.percentage + '%' }"></div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="占比" width="100">
            <template #default="{ row }">
              {{ row.percentage }}%
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    
    <div class="cp-card glass lift section-card">
      <div class="section-head">
        <h3>岗位热度分布</h3>
        <span class="section-sub">按热度区间统计</span>
      </div>
      
      <!-- 岗位热度分布饼图 -->
      <div class="chart-container">
        <VChart class="hot-jobs-pie" :option="hotJobsPieOption" autoresize />
      </div>
    </div>
    
    <div class="cp-card glass lift section-card">
      <div class="section-head">
        <h3>岗位热度趋势</h3>
        <span class="section-sub">最近7天热度变化</span>
      </div>
      
      <!-- 岗位热度趋势图 -->
      <div class="chart-container">
        <VChart class="hot-jobs-trend" :option="hotJobsTrendOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { use } from 'echarts/core'
import * as echarts from 'echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, PieChart, LineChart } from 'echarts/charts'
import { TooltipComponent, LegendComponent, GridComponent, TitleComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, BarChart, PieChart, LineChart, TooltipComponent, LegendComponent, GridComponent, TitleComponent])

const limit = ref(20)
const refreshing = ref(false)
const preheating = ref(false)

const stats = reactive({
  rankingJobs: 20,
  cachedProfiles: 20,
  lastPreheatTime: '4/8 20:53'
})

const rankingList = ref([
  { jobId: 22, visits: 1, percentage: 5.0 },
  { jobId: 11, visits: 1, percentage: 5.0 },
  { jobId: 12, visits: 1, percentage: 5.0 },
  { jobId: 24, visits: 1, percentage: 5.0 },
  { jobId: 25, visits: 1, percentage: 5.0 },
  { jobId: 15, visits: 1, percentage: 5.0 },
  { jobId: 27, visits: 1, percentage: 5.0 },
  { jobId: 16, visits: 1, percentage: 5.0 },
  { jobId: 19, visits: 1, percentage: 5.0 },
  { jobId: 20, visits: 1, percentage: 5.0 },
  { jobId: 21, visits: 1, percentage: 5.0 },
  { jobId: 23, visits: 1, percentage: 5.0 },
  { jobId: 26, visits: 1, percentage: 5.0 },
  { jobId: 28, visits: 1, percentage: 5.0 },
  { jobId: 29, visits: 1, percentage: 5.0 },
  { jobId: 30, visits: 1, percentage: 5.0 },
  { jobId: 31, visits: 1, percentage: 5.0 },
  { jobId: 32, visits: 1, percentage: 5.0 },
  { jobId: 33, visits: 1, percentage: 5.0 },
  { jobId: 34, visits: 1, percentage: 5.0 }
])

// 岗位热度趋势数据
const trendData = ref([
  { date: '4/6', visits: 12 },
  { date: '4/7', visits: 15 },
  { date: '4/8', visits: 10 },
  { date: '4/9', visits: 18 },
  { date: '4/10', visits: 22 },
  { date: '4/11', visits: 16 },
  { date: '4/12', visits: 20 }
])

// 岗位热度图表配置
const hotJobsChartOption = computed(() => {
  const topJobs = rankingList.value.slice(0, 10) // 只显示前10个岗位
  const jobIds = topJobs.map(item => `岗位 ${item.jobId}`)
  const visits = topJobs.map(item => item.visits)
  
  return {
    color: ['#38bdf8'],
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%'
    },
    xAxis: {
      type: 'category',
      data: jobIds,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '访问次数',
        type: 'bar',
        data: visits,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#38bdf8' },
            { offset: 1, color: '#0ea5e9' }
          ])
        },
        barWidth: '60%'
      }
    ]
  }
})

// 岗位热度分布饼图配置
const hotJobsPieOption = computed(() => {
  // 分析热度分布
  const highHot = rankingList.value.filter(item => item.visits >= 5).length
  const mediumHot = rankingList.value.filter(item => item.visits >= 2 && item.visits < 5).length
  const lowHot = rankingList.value.filter(item => item.visits < 2).length
  
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      orient: 'horizontal',
      bottom: 10,
      textStyle: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '热度分布',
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
          { value: highHot, name: '高热度 (≥5次)' },
          { value: mediumHot, name: '中热度 (2-4次)' },
          { value: lowHot, name: '低热度 (<2次)' }
        ]
      }
    ]
  }
})

// 岗位热度趋势图配置
const hotJobsTrendOption = computed(() => {
  const dates = trendData.value.map(item => item.date)
  const visits = trendData.value.map(item => item.visits)
  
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
      data: dates,
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '访问次数',
        type: 'line',
        data: visits,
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

async function refreshRanking() {
  refreshing.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('排行榜已刷新')
  } catch (e) {
    ElMessage.error('刷新失败')
  } finally {
    refreshing.value = false
  }
}

async function preheatCache() {
  preheating.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))
    ElMessage.success('缓存预热成功')
    stats.lastPreheatTime = new Date().toLocaleString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (e) {
    ElMessage.error('预热失败')
  } finally {
    preheating.value = false
  }
}

onMounted(() => {
  // 初始化数据
  // 实际项目中这里应该调用API获取真实数据
})
</script>

<style scoped>
.hot-jobs-page {
  max-width: 1280px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  padding: 14px 16px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  padding: 20px;
  text-align: center;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--cp-text);
  margin-bottom: 8px;
}

.stat-label {
  font-size: 0.9rem;
  color: var(--cp-muted);
}

.section-card {
  margin-bottom: 20px;
}

.section-head {
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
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

.chart-container {
  margin-bottom: 24px;
}

.hot-jobs-chart {
  width: 100%;
  height: 500px;
}

.hot-jobs-pie {
  width: 100%;
  height: 450px;
}

.hot-jobs-trend {
  width: 100%;
  height: 400px;
}

.ranking-table {
  margin-top: 20px;
}

.rank-number {
  display: inline-block;
  width: 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  font-size: 0.8rem;
  font-weight: 600;
}

.visit-count {
  display: flex;
  align-items: center;
  gap: 12px;
}

.count {
  font-weight: 600;
  min-width: 40px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: rgba(148, 163, 184, 0.2);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #0ea5e9);
  border-radius: 4px;
  transition: width 0.3s ease;
}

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

@media (max-width: 768px) {
  .toolbar {
    flex-wrap: wrap;
  }
  
  .hot-jobs-chart {
    height: 300px;
  }
  
  .x-axis-label {
    rotate: 45;
  }
}
</style>