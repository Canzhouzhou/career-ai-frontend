<template>
  <div class="radar-container">
    <VChart class="radar-chart" :option="chartOption" autoresize />
  </div>
</template>

<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { RadarChart } from 'echarts/charts'
import { TooltipComponent, RadarComponent, LegendComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, RadarChart, TooltipComponent, RadarComponent, LegendComponent])

const props = defineProps({
  /** 与 indicators 顺序对应的 0–100 数值 */
  values: {
    type: Array,
    default: () => [72, 68, 85, 70, 75, 65, 78, 82],
  },
  /** 是否为管理员视图 */
  isAdmin: {
    type: Boolean,
    default: false
  }
})

// 管理员指标
const adminIndicators = [
  { name: '简历', max: 100 },
  { name: '匹配', max: 100 },
  { name: 'AI 服务', max: 100 },
  { name: '成长', max: 100 },
  { name: '综合', max: 100 },
]

// 普通用户个人能力指标
const userIndicators = [
  { name: '学习能力', max: 100 },
  { name: '创新思维', max: 100 },
  { name: '团队合作', max: 100 },
  { name: '沟通表达', max: 100 },
  { name: '专业技能', max: 100 },
  { name: '项目经验', max: 100 },
  { name: '实习经历', max: 100 },
  { name: '学术能力', max: 100 }
]

const chartOption = computed(() => {
  const isAdminView = props.isAdmin
  const indicators = isAdminView ? adminIndicators : userIndicators
  const values = props.values
  
  return {
    color: ['#38bdf8'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 },
      formatter: function(params) {
        return `${params.name}: ${params.value}`
      }
    },
    legend: {
      show: !isAdminView,
      bottom: 10,
      textStyle: {
        color: '#64748b',
        fontSize: 12
      }
    },
    radar: {
      indicator: indicators,
      center: ['50%', '50%'],
      radius: isAdminView ? '65%' : '60%',
      axisName: {
        color: '#64748b',
        fontSize: 12,
        padding: 10,
        overflow: 'break',
        lineHeight: 16
      },
      splitLine: {
        lineStyle: {
          color: isAdminView 
            ? 'rgba(125, 200, 230, 0.35)' 
            : 'rgba(125, 200, 230, 0.25)'
        }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: isAdminView 
            ? ['rgba(225, 245, 254, 0.35)', 'rgba(186, 230, 253, 0.22)']
            : [
                'rgba(225, 245, 254, 0.4)',
                'rgba(186, 230, 253, 0.3)',
                'rgba(125, 211, 252, 0.2)',
                'rgba(56, 189, 248, 0.1)'
              ]
        }
      },
      axisLine: {
        lineStyle: {
          color: isAdminView 
            ? 'rgba(125, 200, 230, 0.45)' 
            : 'rgba(125, 200, 230, 0.3)'
        }
      }
    },
    series: [
      {
        type: 'radar',
        name: isAdminView ? '系统统计' : '个人能力',
        data: [
          {
            value: values,
            name: isAdminView ? '系统统计' : '个人能力',
            areaStyle: {
              color: isAdminView 
                ? 'rgba(56, 189, 248, 0.22)' 
                : 'rgba(56, 189, 248, 0.3)'
            },
            lineStyle: {
              width: isAdminView ? 2 : 3,
              color: '#38bdf8',
              shadowColor: 'rgba(56, 189, 248, 0.5)',
              shadowBlur: 10
            },
            itemStyle: {
              color: '#38bdf8',
              borderColor: '#fff',
              borderWidth: 2,
              shadowColor: 'rgba(56, 189, 248, 0.8)',
              shadowBlur: 8
            },
            symbol: 'circle',
            symbolSize: isAdminView ? 6 : 8,
          },
        ],
        animationDuration: 1500,
        animationEasing: 'cubicOut',
        animationDelay: 0
      },
    ],
  }
})
</script>

<style scoped>
.radar-container {
  width: 100%;
  min-height: 500px;
  height: 100%;
}

.radar-chart {
  width: 100%;
  height: 100%;
  min-height: 500px;
}
</style>
