<template>
  <div class="page-shell">
    <h1 class="page-title">用户管理</h1>
    <p class="page-desc">管理员可查看、搜索与编辑用户（需后端 ADMIN 角色）。</p>

    <div class="cp-card toolbar">
      <el-input v-model="keyword" placeholder="搜索关键词" clearable style="width: 240px" @keyup.enter="search" />
      <el-button type="primary" :loading="loading" @click="load">刷新列表</el-button>
      <el-button :loading="loading" @click="search">搜索</el-button>
    </div>

    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :md="12">
        <div class="cp-card">
          <h4>用户角色分布</h4>
          <div class="chart-container">
            <VChart class="role-chart" :option="roleDistributionOption" autoresize />
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="cp-card">
          <h4>用户状态分布</h4>
          <div class="chart-container">
            <VChart class="status-chart" :option="statusDistributionOption" autoresize />
          </div>
        </div>
      </el-col>
    </el-row>

    <div class="cp-card">
      <el-table :data="users" stripe v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="username" label="用户名" width="140" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="role" label="角色" width="120" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.active ? 'success' : 'danger'" size="small">{{ row.active ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="edit(row)">编辑</el-button>
            <el-button link @click="resetPwd(row)">重置密码</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dlg.visible" title="编辑用户" width="520px" destroy-on-close>
      <el-form v-if="dlg.row" label-position="top">
        <el-form-item label="真实姓名"><el-input v-model="dlg.row.realName" /></el-form-item>
        <el-form-item label="手机"><el-input v-model="dlg.row.phoneNumber" /></el-form-item>
        <el-form-item label="角色">
          <el-select v-model="dlg.row.role" style="width: 100%">
            <el-option label="USER" value="USER" />
            <el-option label="ADMIN" value="ADMIN" />
            <el-option label="SUPER_ADMIN" value="SUPER_ADMIN" />
            <el-option label="GUEST" value="GUEST" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="dlg.row.active" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlg.visible = false">取消</el-button>
        <el-button type="primary" :loading="dlg.saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminApi } from '@/api/admin'
import { use, init } from 'echarts/core'
import { PieChart, BarChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([
  PieChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  CanvasRenderer
])

const loading = ref(false)
const users = ref([])
const keyword = ref('')

const dlg = reactive({
  visible: false,
  saving: false,
  row: null,
})

// 图表数据计算
const roleDistribution = computed(() => {
  const roles = {}
  users.value.forEach(user => {
    const role = user.role || '未知'
    roles[role] = (roles[role] || 0) + 1
  })
  return Object.entries(roles).map(([name, value]) => ({ name, value }))
})

const statusDistribution = computed(() => {
  const status = {
    '启用': 0,
    '停用': 0
  }
  users.value.forEach(user => {
    status[user.active ? '启用' : '停用']++
  })
  return Object.entries(status).map(([name, value]) => ({ name, value }))
})

// 图表配置
const roleDistributionOption = computed(() => {
  return {
    color: ['#38bdf8', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: roleDistribution.value.map(item => item.name),
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center'
    },
    series: [
      {
        name: '角色分布',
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
        data: roleDistribution.value
      }
    ]
  }
})

const statusDistributionOption = computed(() => {
  return {
    color: ['#10b981', '#ef4444'],
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(225, 245, 254, 0.96)',
      borderColor: 'rgba(125, 200, 230, 0.55)',
      textStyle: { color: '#1e293b', fontSize: 12 }
    },
    legend: {
      data: statusDistribution.value.map(item => item.name),
      textStyle: {
        color: '#64748b',
        fontSize: 12
      },
      top: 'top',
      left: 'center'
    },
    series: [
      {
        name: '状态分布',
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
        data: statusDistribution.value
      }
    ]
  }
})

async function load() {
  loading.value = true
  try {
    const { data } = await adminApi.users()
    users.value = data || []
  } finally {
    loading.value = false
  }
}

async function search() {
  if (!keyword.value?.trim()) {
    load()
    return
  }
  loading.value = true
  try {
    const { data } = await adminApi.search(keyword.value.trim())
    users.value = data || []
  } finally {
    loading.value = false
  }
}

function edit(row) {
  dlg.row = JSON.parse(JSON.stringify(row))
  dlg.visible = true
}

async function save() {
  if (!dlg.row) return
  dlg.saving = true
  try {
    await adminApi.updateUser(dlg.row.id, dlg.row)
    ElMessage.success('已保存')
    dlg.visible = false
    load()
  } finally {
    dlg.saving = false
  }
}

async function resetPwd(row) {
  try {
    await ElMessageBox.confirm(`确定重置用户 ${row.username} 的密码？`, '确认', { type: 'warning' })
    await adminApi.resetPassword(row.id)
    ElMessage.success('已重置（请查看后端默认策略）')
  } catch {
    /* cancel */
  }
}

onMounted(load)
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
}

.chart-row {
  margin-bottom: 16px;
}

.chart-container {
  margin: 16px 0;
  height: 300px;
  width: 100%;
  position: relative;
}

.role-chart,
.status-chart {
  width: 100%;
  height: 100%;
}

h4 {
  margin: 0 0 10px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #475569;
}

@media (max-width: 768px) {
  .chart-container {
    height: 250px;
  }
}
</style>
