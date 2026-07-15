<template>
  <div class="reports-page page-shell">
    <h1 class="page-title">报告中心</h1>
    <p class="page-desc">生成与导出均基于当前登录账号；生成匹配类报告时请选择一个岗位。</p>

    <el-row :gutter="20">
      <el-col :xs="24" :md="10">
        <div class="cp-card">
          <h3>导出选项</h3>
          <el-form label-position="top">
            <el-form-item label="导出类型">
              <el-select v-model="form.exportType" style="width: 100%">
                <el-option label="学生画像" value="STUDENT_PROFILE" />
                <el-option label="职业规划" value="CAREER_PLAN" />
                <el-option label="匹配分析" value="MATCH_ANALYSIS" />
                <el-option label="完整报告" value="COMPLETE_REPORT" />
              </el-select>
            </el-form-item>
            <el-form-item label="匹配报告所用岗位">
              <el-select
                v-model="matchJobSelect"
                filterable
                clearable
                placeholder="生成匹配报告时请选择"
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
            <el-form-item label="格式（可选）">
              <el-input v-model="form.format" placeholder="如 PDF" clearable />
            </el-form-item>
            <el-space wrap>
              <el-button type="primary" :loading="loading.career" @click="genCareer">职业规划报告</el-button>
              <el-button type="primary" :loading="loading.match" @click="genMatch">匹配报告</el-button>
              <el-button type="primary" :loading="loading.ability" @click="genAbility">能力报告</el-button>
            </el-space>
            <el-divider />
            <el-space wrap>
              <el-button type="primary" plain :loading="loading.pdf" @click="exportPdf">导出 PDF</el-button>
              <el-button type="primary" plain :loading="loading.word" @click="exportWord">导出 Word</el-button>
              <el-button type="primary" plain :loading="loading.excel" @click="exportExcel">导出 Excel</el-button>
            </el-space>
          </el-form>
        </div>
        <div class="cp-card">
          <h3>报告类型分布</h3>
          <div class="chart-container">
            <VChart class="report-type-chart" :option="reportTypeOption" autoresize />
          </div>
        </div>
        <div class="cp-card block">
          <h3>报告历史</h3>
          <el-button type="primary" :loading="loading.history" @click="loadHistory">刷新</el-button>
          <el-table v-if="historyData.length > 0" :data="historyData" style="margin-top: 16px">
            <el-table-column prop="reportType" label="报告类型" width="150">
              <template #default="scope">
                {{ getReportTypeName(scope.row.reportType) }}
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="生成时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="jobTitle" label="关联岗位" />
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button size="small" type="primary" link @click="downloadReport(scope.row)">
                  下载
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <div v-else class="empty-history" style="margin-top: 20px; text-align: center; color: #94a3b8;">
            暂无报告历史
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :md="14">
        <div class="cp-card">
          <h3>报告生成趋势</h3>
          <div class="chart-container">
            <VChart class="report-trend-chart" :option="reportTrendOption" autoresize />
          </div>
        </div>
        <div class="cp-card">
          <h3>匹配度分布</h3>
          <div class="chart-container">
            <VChart class="match-distribution-chart" :option="matchDistributionOption" autoresize />
          </div>
        </div>
        <div class="cp-card output">
          <h3>生成结果</h3>
          <div class="pre-wrap">{{ output }}</div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { reportsApi } from '@/api/reports'
import { downloadBlob } from '@/utils/download'
import { useAuthStore } from '@/stores/auth'
import { formatJobOptionLabel, jobProfileId, useJobList } from '@/composables/useJobList'
import { use } from 'echarts/core'
import * as echarts from 'echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, BarChart, LineChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, GridComponent, DatasetComponent, TransformComponent, LegendComponent } from 'echarts/components'

use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  DatasetComponent,
  TransformComponent,
  LegendComponent,
  PieChart,
  BarChart,
  LineChart,
  CanvasRenderer
])

const auth = useAuthStore()
const { jobs, loading: jobsLoading, load: loadJobs } = useJobList()
const matchJobSelect = ref(undefined)

const form = reactive({
  exportType: 'COMPLETE_REPORT',
  format: '',
})

const output = ref('生成内容将显示在此处。')
const historyJson = ref('—')
const historyData = ref([])

const loading = reactive({
  career: false,
  match: false,
  ability: false,
  pdf: false,
  word: false,
  excel: false,
  history: false,
})

const fileSlug = () => auth.userInfo?.userId || 'report'

onMounted(() => {
  loadJobs()
  loadHistory()
})

// 报告类型映射
function getReportTypeName(type) {
  const typeMap = {
    'CAREER_PLAN': '职业规划报告',
    'MATCH_ANALYSIS': '匹配报告',
    'ABILITY_ANALYSIS': '能力报告',
    'COMPLETE_REPORT': '完整报告',
    'STUDENT_PROFILE': '学生画像'
  }
  return typeMap[type] || type
}

// 格式化日期
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 获取状态标签类型
function getStatusType(status) {
  const statusMap = {
    'COMPLETED': 'success',
    'PENDING': 'warning',
    'FAILED': 'danger',
    'GENERATING': 'info'
  }
  return statusMap[status] || 'info'
}

// 下载报告
async function downloadReport(report) {
  try {
    const res = await reportsApi.downloadReport(report.id)
    downloadBlob(res.data, `${report.reportType}_${report.id}.pdf`)
    ElMessage.success('已开始下载')
  } catch (error) {
    ElMessage.error('下载失败，请重试')
  }
}

async function genCareer() {
  loading.career = true
  try {
    const { data } = await reportsApi.myCareer({
      exportType: form.exportType,
      format: form.format || undefined,
    })
    output.value = data
  } finally {
    loading.career = false
  }
}

async function genMatch() {
  const jid = matchJobSelect.value != null && matchJobSelect.value !== '' ? Number(matchJobSelect.value) : NaN
  if (Number.isNaN(jid)) {
    ElMessage.warning('请先选择岗位')
    return
  }
  loading.match = true
  try {
    const { data } = await reportsApi.myMatch({ jobId: jid })
    output.value = data
  } finally {
    loading.match = false
  }
}

async function genAbility() {
  loading.ability = true
  try {
    const { data } = await reportsApi.myAbility()
    output.value = data
  } finally {
    loading.ability = false
  }
}

async function exportPdf() {
  loading.pdf = true
  try {
    const res = await reportsApi.myExportPdf({
      exportType: form.exportType,
      format: form.format || undefined,
    })
    downloadBlob(res.data, `career_report_${fileSlug()}.pdf`)
    ElMessage.success('已开始下载')
  } finally {
    loading.pdf = false
  }
}

async function exportWord() {
  loading.word = true
  try {
    const res = await reportsApi.myExportWord({
      exportType: form.exportType,
      format: form.format || undefined,
    })
    downloadBlob(res.data, `career_report_${fileSlug()}.docx`)
    ElMessage.success('已开始下载')
  } finally {
    loading.word = false
  }
}

async function exportExcel() {
  loading.excel = true
  try {
    const res = await reportsApi.myExportExcel({
      exportType: form.exportType,
      format: form.format || undefined,
    })
    downloadBlob(res.data, `career_report_${fileSlug()}.xlsx`)
    ElMessage.success('已开始下载')
  } finally {
    loading.excel = false
  }
}

async function loadHistory() {
  loading.history = true
  try {
    const { data } = await reportsApi.myHistory()
    historyJson.value = JSON.stringify(data, null, 2)
    // 假设API返回的数据结构中包含recentReports数组
    historyData.value = data.recentReports || []
  } finally {
    loading.history = false
  }
}

// 报告类型分布饼图配置
const reportTypeOption = computed(() => {
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc', '#f472b6'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['职业规划报告', '匹配报告', '能力报告', '完整报告'],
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
        name: '报告类型',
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
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: 35, name: '职业规划报告' },
          { value: 25, name: '匹配报告' },
          { value: 20, name: '能力报告' },
          { value: 20, name: '完整报告' }
        ]
      }
    ]
  }
})

// 报告生成趋势图配置
const reportTrendOption = computed(() => {
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  const careerReports = [5, 8, 12, 15, 20, 25, 30, 35, 40, 45, 50, 55]
  const matchReports = [3, 5, 8, 10, 12, 15, 18, 20, 22, 25, 28, 30]
  const abilityReports = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]
  
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: ['职业规划报告', '匹配报告', '能力报告'],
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
      data: months,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      name: '生成数量',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '职业规划报告',
        type: 'line',
        data: careerReports,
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
        name: '匹配报告',
        type: 'line',
        data: matchReports,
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
        name: '能力报告',
        type: 'line',
        data: abilityReports,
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

// 匹配度分布柱状图配置
const matchDistributionOption = computed(() => {
  const ranges = ['80-100%', '60-79%', '40-59%', '20-39%', '0-19%']
  const counts = [15, 25, 20, 10, 5]
  
  return {
    color: ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb7185'],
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
      data: ['匹配度分布'],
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
      data: ranges,
      axisLabel: {
        color: '#64748b',
        fontSize: 12,
        rotate: 30
      },
      boundaryGap: true
    },
    yAxis: {
      type: 'value',
      name: '报告数量',
      axisLabel: {
        color: '#64748b',
        fontSize: 12
      }
    },
    series: [
      {
        name: '匹配度分布',
        type: 'bar',
        data: counts,
        itemStyle: {
          color: function(params) {
            const colors = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb7185']
            return colors[params.dataIndex]
          }
        },
        barWidth: '60%'
      }
    ]
  }
})
</script>

<style scoped>
.reports-page {
  max-width: 1220px;
}

h3 {
  margin: 0 0 14px;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.block {
  margin-top: var(--cp-space-section);
}

.output {
  min-height: 360px;
}

.json-pre {
  margin-top: 12px;
  font-size: 12px;
  max-height: 240px;
  overflow: auto;
}

/* 图表容器样式 */
.chart-container {
  margin: 16px 0;
  height: 400px;
  width: 100%;
  position: relative;
}

.report-type-chart,
.report-trend-chart,
.match-distribution-chart {
  width: 100%;
  height: 100%;
}

@media (max-width: 768px) {
  .chart-container {
    height: 300px;
  }
}
</style>
