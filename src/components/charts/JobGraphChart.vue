<template>
  <div ref="chartRef" class="job-graph-chart" />
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, shallowRef } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  nodes: { type: Array, default: () => [] },
  edges: { type: Array, default: () => [] },
  height: { type: String, default: '520px' },
  highlightNode: { type: String, default: '' },
})
const emit = defineEmits(['node-click'])

const chartRef = ref(null)
const chart = shallowRef(null)

const RELATION_COLORS = {
  PROMOTES_TO: '#6366f1',
  TRANSFER_TO: '#f59e0b',
  REQUIRES_SKILL: '#10b981',
  SIMILAR: '#ec4899',
  default: '#94a3b8',
}

const RELATION_LABELS = {
  PROMOTES_TO: '晋升',
  TRANSFER_TO: '转岗',
  REQUIRES_SKILL: '技能关联',
  SIMILAR: '相似',
}

function buildOption() {
  // 提取所有唯一 category 并赋予颜色
  const categoryColorMap = {
    '默认': '#6366f1',
    '技术类': '#3b82f6', '技术': '#3b82f6',
    '产品类': '#f59e0b', '产品': '#f59e0b',
    '设计类': '#ec4899', '设计': '#ec4899',
    '管理类': '#10b981', '管理': '#10b981',
    '运营类': '#8b5cf6', '运营': '#8b5cf6',
    '市场类': '#ef4444', '市场': '#ef4444',
    '数据类': '#06b6d4', '数据': '#06b6d4',
    '销售类': '#f97316', '销售': '#f97316',
    '人力资源类': '#14b8a6', '人力资源': '#14b8a6',
    '法律类': '#a855f7', '法律': '#a855f7',
    '职能类': '#64748b', '职能': '#64748b',
    '财务类': '#eab308', '财务': '#eab308',
    '其他类': '#94a3b8', '其他': '#94a3b8',
  }
  const categories = [...new Set(props.nodes.map((n) => n.category || '默认'))].map((name) => ({
    name,
    itemStyle: { color: categoryColorMap[name] || '#6366f1' },
  }))

  const nodes = props.nodes.map((n, i) => ({
    id: n.id || n.name || `node-${i}`,
    name: n.label || n.name || `节点${i}`,
    category: n.category ? categories.findIndex((c) => c.name === n.category) : 0,
    symbolSize: n.symbolSize || (n.level === '高级' ? 48 : n.level === '中级' ? 38 : n.level === '初级' ? 30 : 35),
    itemStyle: {
      color: n.color || categoryColorMap[n.category] || '#6366f1',
      borderColor: props.highlightNode === (n.name || n.id) ? '#f59e0b' : '#fff',
      borderWidth: props.highlightNode === (n.name || n.id) ? 3 : 1,
    },
    label: {
      show: true,
      fontSize: 11,
      color: '#334155',
      fontWeight: props.highlightNode === (n.name || n.id) ? 'bold' : 'normal',
    },
    value: n.value || {},
  }))

  const edgeData = props.edges.map((e) => {
    const relType = e.relation || e.type || 'default'
    return {
      source: e.source || e.from,
      target: e.target || e.to,
      lineStyle: {
        color: RELATION_COLORS[relType] || RELATION_COLORS.default,
        width: relType === 'PROMOTES_TO' ? 2 : 1.2,
        curveness: relType === 'TRANSFER_TO' ? 0.2 : 0,
        type: relType === 'SIMILAR' ? 'dashed' : 'solid',
      },
      label: {
        show: true,
        formatter: RELATION_LABELS[relType] || relType,
        fontSize: 9,
        color: '#64748b',
      },
    }
  })

  return {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderColor: '#e2e8f0',
      textStyle: { color: '#1e293b', fontSize: 13 },
      formatter: (params) => {
        if (params.dataType === 'node') {
          const d = params.data
          const val = d.value || {}
          let html = `<b>${d.name}</b>`
          if (val.level) html += `<br/>级别: ${val.level}`
          if (val.salary) html += `<br/>薪资: ${val.salary}`
          if (val.skills) html += `<br/>技能: ${val.skills}`
          return html
        }
        return `${params.data.source} → ${params.data.target}`
      },
    },
    legend: categories.length > 1 ? {
      data: categories.map((c) => c.name),
      top: 8,
      right: 12,
      textStyle: { fontSize: 12 },
    } : undefined,
    series: [
      {
        type: 'graph',
        layout: 'force',
        animation: true,
        animationDuration: 800,
        data: nodes,
        links: edgeData,
        categories,
        roam: true,
        draggable: true,
        force: {
          repulsion: 320,
          edgeLength: [80, 200],
          gravity: 0.06,
        },
        emphasis: {
          focus: 'adjacency',
          lineStyle: { width: 3 },
          label: { fontSize: 13, fontWeight: 'bold' },
        },
        lineStyle: { opacity: 0.7 },
        edgeSymbol: ['none', 'arrow'],
        edgeSymbolSize: [0, 8],
      },
    ],
  }
}

function render() {
  if (!chart.value || !props.nodes.length) return
  chart.value.setOption(buildOption(), true)
}

function handleResize() {
  chart.value?.resize()
}

function handleChartClick(params) {
  if (!params || params.dataType !== 'node') return
  const d = params.data || {}
  emit('node-click', {
    id: d.id || '',
    name: d.name || '',
    label: d.name || '',
    value: d.value || {},
  })
}

onMounted(() => {
  chart.value = echarts.init(chartRef.value)
  chart.value.on('click', handleChartClick)
  render()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chart.value?.off('click', handleChartClick)
  chart.value?.dispose()
})

watch([() => props.nodes, () => props.edges, () => props.highlightNode], render, { deep: true })
</script>

<style scoped>
.job-graph-chart {
  width: 100%;
  height: v-bind(height);
  min-height: 400px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(248,250,252,0.5) 0%, rgba(241,245,249,0.3) 100%);
}
</style>
