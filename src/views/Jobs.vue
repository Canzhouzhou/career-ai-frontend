<template>
  <div class="jobs-page page-shell">
    <div class="jobs-hero">
      <div>
        <h1 class="page-title">{{ isAdmin ? '岗位管理' : '岗位浏览' }}</h1>
        <p class="page-desc">
          {{ isAdmin ? '维护岗位与画像；普通用户仅可浏览与查看详情。' : '浏览在招岗位，点击卡片查看详情。' }}
        </p>
      </div>
      <div v-if="isAdmin" class="hero-actions">
        <el-upload
          :auto-upload="false"
          :show-file-list="false"
          accept=".xlsx,.xls"
          :on-change="handleImportFile"
        >
          <el-button plain :loading="importLoading">
            <el-icon><Upload /></el-icon>
            导入数据
          </el-button>
        </el-upload>
        <el-button type="primary" plain :loading="batchLoading" @click="batchProfiles">批量生成画像</el-button>
        <el-button type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>
          新建岗位
        </el-button>
      </div>
    </div>

    <div class="toolbar cp-card">
      <el-input
        v-model="keyword"
        clearable
        placeholder="搜索职位、公司、行业、地点…"
        class="search-input"
        :prefix-icon="Search"
      />
      <el-select v-model="industryFilter" clearable placeholder="行业筛选" style="width: 180px">
        <el-option v-for="ind in industryOptions" :key="ind" :label="ind" :value="ind" />
      </el-select>
      <el-button type="primary" plain @click="toggleAdvancedFilter">
        <el-icon><Filter /></el-icon>
        高级筛选
      </el-button>
    </div>
    
    <!-- 高级筛选面板 -->
    <div v-if="advancedFilterVisible" class="advanced-filter cp-card">
      <div class="filter-header">
        <h3>高级筛选</h3>
        <el-button type="text" @click="resetFilter">重置</el-button>
      </div>
      <el-row :gutter="16" class="filter-row">
        <el-col :span="8">
          <el-form-item label="薪资范围">
            <el-select v-model="filterForm.salaryRange" clearable placeholder="选择薪资范围">
              <el-option label="10K以下" value="<10K" />
              <el-option label="10-20K" value="10-20K" />
              <el-option label="20-30K" value="20-30K" />
              <el-option label="30-50K" value="30-50K" />
              <el-option label="50K以上" value=">50K" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="经验要求">
            <el-select v-model="filterForm.experience" clearable placeholder="选择经验要求">
              <el-option label="应届毕业生" value="fresh" />
              <el-option label="1-3年" value="1-3" />
              <el-option label="3-5年" value="3-5" />
              <el-option label="5-10年" value="5-10" />
              <el-option label="10年以上" value=">10" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="学历要求">
            <el-select v-model="filterForm.education" clearable placeholder="选择学历要求">
              <el-option label="高中及以下" value="highSchool" />
              <el-option label="大专" value="college" />
              <el-option label="本科" value="bachelor" />
              <el-option label="硕士" value="master" />
              <el-option label="博士" value="phd" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16" class="filter-row">
        <el-col :span="8">
          <el-form-item label="公司规模">
            <el-select v-model="filterForm.companySize" clearable placeholder="选择公司规模">
              <el-option label="50人以下" value="<50" />
              <el-option label="50-100人" value="50-100" />
              <el-option label="100-500人" value="100-500" />
              <el-option label="500-1000人" value="500-1000" />
              <el-option label="1000人以上" value=">1000" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="公司类型">
            <el-select v-model="filterForm.companyType" clearable placeholder="选择公司类型">
              <el-option label="民营企业" value="private" />
              <el-option label="国有企业" value="state" />
              <el-option label="外资企业" value="foreign" />
              <el-option label="合资企业" value="joint" />
              <el-option label="创业公司" value="startup" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="职位类型">
            <el-select v-model="filterForm.jobType" clearable placeholder="选择职位类型">
              <el-option label="全职" value="fullTime" />
              <el-option label="兼职" value="partTime" />
              <el-option label="实习" value="internship" />
              <el-option label="临时工" value="temporary" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <div class="filter-actions">
        <el-button @click="advancedFilterVisible = false">取消</el-button>
        <el-button type="primary" @click="applyFilter">应用筛选</el-button>
      </div>
    </div>

    <el-row v-loading="loading" :gutter="14" class="card-grid">
      <el-col v-for="row in pagedList" :key="row.id" :xs="24" :sm="12" :md="8" :lg="6">
        <div class="job-card" @click="openDetail(row)">
          <div class="job-card-title">{{ displayTitle(row) }}</div>
          <div class="job-card-sub">{{ displayCompany(row) }}</div>
          <div class="job-card-meta">
            <span>{{ displayIndustry(row) }}</span>
            <span v-if="displayLocation(row)">{{ displayLocation(row) }}</span>
          </div>
          <div v-if="displaySalary(row)" class="job-card-salary">{{ displaySalary(row) }}</div>
        </div>
      </el-col>
    </el-row>

    <div v-if="total > 0" class="pagination-bar">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[12, 24, 48, 96]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <el-empty v-if="!loading && pagedList.length === 0 && total === 0" description="暂无岗位或没有匹配的搜索结果" />

    <el-drawer v-model="detail.open" :title="detail.title" size="min(520px, 92vw)" destroy-on-close>
      <template v-if="detail.row">
        <div class="detail-block">
          <h4>基本信息</h4>
          <p><strong>职位</strong>：{{ displayTitle(detail.row) }}</p>
          <p><strong>公司</strong>：{{ displayCompany(detail.row) }}</p>
          <p><strong>行业</strong>：{{ displayIndustry(detail.row) }}</p>
          <p><strong>地点</strong>：{{ displayLocation(detail.row) || '—' }}</p>
          <p><strong>薪资</strong>：{{ displaySalary(detail.row) || '—' }}</p>
        </div>
        <div class="detail-block">
          <h4>职位描述</h4>
          <div class="detail-text">{{ detail.row.job?.description || detail.row.description || '—' }}</div>
        </div>
        <div class="detail-block">
          <h4>任职要求</h4>
          <div class="detail-text">{{ detail.row.job?.requirements || '—' }}</div>
        </div>
        <div class="detail-actions">
          <el-button v-if="isAdmin" type="primary" link @click="openEditFromDetail">编辑</el-button>
          <el-button v-if="isAdmin" type="danger" link @click="remove(detail.row)">删除</el-button>
          <el-button type="primary" link @click="showProfile(detail.row.id)">查看画像</el-button>
          <el-button link @click="showSimilar(detail.row.id)">相似岗位</el-button>
          <el-button link @click="showTrend(detail.row.id)">趋势</el-button>
          <el-button type="primary" link @click="showGraph()">
            <el-icon><Share /></el-icon>岗位图谱
          </el-button>
          <el-button type="warning" link @click="showRelation(detail.row.id)">
            <el-icon><Connection /></el-icon>关联图谱
          </el-button>
        </div>
      </template>
    </el-drawer>

    <el-dialog v-model="formDialog.visible" :title="formDialog.title" width="640px" destroy-on-close>
      <el-form label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="职位名称" required>
              <el-input v-model="formDialog.job.title" placeholder="必填" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公司名称">
              <el-input v-model="formDialog.job.companyName" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="行业">
              <el-input v-model="formDialog.job.industry" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="地点">
              <el-input v-model="formDialog.job.location" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="薪资范围">
              <el-input v-model="formDialog.job.salaryRange" placeholder="如 20-35K" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="公司规模">
              <el-input v-model="formDialog.job.companySize" placeholder="如 500-1000人" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="公司类型">
              <el-input v-model="formDialog.job.companyType" placeholder="如 民营/外企" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="职位编码">
              <el-input v-model="formDialog.job.jobCode" placeholder="可选" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="职位描述">
          <el-input v-model="formDialog.job.description" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="任职要求">
          <el-input v-model="formDialog.job.requirements" type="textarea" :rows="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="formDialog.saving" @click="saveJob">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="textDialog.visible" :title="textDialog.title" width="720px">
      <div class="pre-wrap">{{ textDialog.content }}</div>
    </el-dialog>

    <!-- 岗位画像展示对话框 -->
    <el-dialog v-model="profileDialog.visible" title="岗位画像" width="800px" top="5vh" destroy-on-close>
      <div v-if="profileDialog.loading" class="profile-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      <div v-else-if="profileDialog.data" class="profile-container">
        <!-- 职位标题 -->
        <div class="profile-header">
          <h2 class="profile-title">{{ profileDialog.data.jobTitle || '未知岗位' }}</h2>
          <div class="profile-tags">
            <el-tag v-if="profileDialog.data.industry" type="info" effect="plain">
              {{ profileDialog.data.industry }}
            </el-tag>
            <el-tag v-if="profileDialog.data.location" type="info" effect="plain">
              {{ profileDialog.data.location }}
            </el-tag>
          </div>
        </div>

        <!-- 薪资和经验信息 -->
        <div class="profile-summary">
          <div v-if="profileDialog.data.salary" class="summary-item salary">
            <span class="summary-label">薪资范围</span>
            <span class="summary-value">
              {{ formatSalary(profileDialog.data.salary) }}
            </span>
          </div>
          <div v-if="profileDialog.data.experience" class="summary-item">
            <span class="summary-label">经验要求</span>
            <span class="summary-value">
              {{ formatExperience(profileDialog.data.experience) }}
            </span>
          </div>
          <div v-if="profileDialog.data.education" class="summary-item">
            <span class="summary-label">学历要求</span>
            <span class="summary-value">
              {{ formatEducation(profileDialog.data.education) }}
            </span>
          </div>
        </div>

        <!-- 技能要求 -->
        <div v-if="hasSkills(profileDialog.data.skills)" class="profile-section">
          <h3 class="section-title">
            <el-icon><Collection /></el-icon>
            技能要求
          </h3>
          <div class="skills-grid">
            <div v-if="profileDialog.data.skills?.hardSkills?.length" class="skill-group">
              <div class="skill-type">硬技能</div>
              <div class="skill-tags">
                <el-tag v-for="skill in profileDialog.data.skills.hardSkills" :key="skill" type="primary" effect="light" class="skill-tag">
                  {{ skill }}
                </el-tag>
              </div>
            </div>
            <div v-if="profileDialog.data.skills?.softSkills?.length" class="skill-group">
              <div class="skill-type">软技能</div>
              <div class="skill-tags">
                <el-tag v-for="skill in profileDialog.data.skills.softSkills" :key="skill" type="success" effect="light" class="skill-tag">
                  {{ skill }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>

        <!-- 工作职责 -->
        <div v-if="profileDialog.data.responsibilities?.length" class="profile-section">
          <h3 class="section-title">
            <el-icon><Document /></el-icon>
            工作职责
          </h3>
          <ul class="item-list">
            <li v-for="(item, idx) in profileDialog.data.responsibilities" :key="idx">
              {{ item }}
            </li>
          </ul>
        </div>

        <!-- 任职要求 -->
        <div v-if="profileDialog.data.qualifications?.length" class="profile-section">
          <h3 class="section-title">
            <el-icon><Checked /></el-icon>
            任职要求
          </h3>
          <ul class="item-list">
            <li v-for="(item, idx) in profileDialog.data.qualifications" :key="idx">
              {{ item }}
            </li>
          </ul>
        </div>

        <!-- 发展前景与竞争情况 -->
        <div class="profile-section two-col">
          <div v-if="profileDialog.data.prospects" class="info-card">
            <h4 class="info-card-title">发展前景</h4>
            <p class="info-card-content">{{ profileDialog.data.prospects }}</p>
          </div>
          <div v-if="profileDialog.data.competition" class="info-card">
            <h4 class="info-card-title">竞争情况</h4>
            <p class="info-card-content">{{ profileDialog.data.competition }}</p>
          </div>
        </div>

        <!-- 适合人群 -->
        <div v-if="profileDialog.data.suitableFor?.length" class="profile-section">
          <h3 class="section-title">
            <el-icon><User /></el-icon>
            适合人群
          </h3>
          <div class="suitable-tags">
            <el-tag v-for="item in profileDialog.data.suitableFor" :key="item" type="warning" effect="plain" class="suitable-tag">
              {{ item }}
            </el-tag>
          </div>
        </div>
      </div>
      <div v-else class="profile-empty">
        暂无画像数据
      </div>
    </el-dialog>

    <!-- 岗位知识图谱弹窗 -->
    <el-dialog v-model="graphDialog.visible" title="岗位知识图谱" width="900px" top="4vh" destroy-on-close>
      <div v-if="graphDialog.loading" class="graph-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载图谱数据...</span>
      </div>
      <div v-else-if="graphDialog.nodes.length" class="graph-wrapper">
        <div class="graph-legend">
          <span class="legend-item"><span class="legend-line" style="background:#6366f1" />晋升</span>
          <span class="legend-item"><span class="legend-line" style="background:#f59e0b" />转岗</span>
          <span class="legend-item"><span class="legend-line" style="background:#10b981" />技能关联</span>
          <span class="legend-item"><span class="legend-line" style="background:#ec4899;border-style:dashed" />相似</span>
        </div>
        <JobGraphChart :nodes="graphDialog.nodes" :edges="graphDialog.edges" height="500px" @node-click="handleGraphNodeClick" />
        <div class="graph-summary">
          <span>共 {{ graphDialog.nodes.length }} 个岗位节点，{{ graphDialog.edges.length }} 条关系</span>
        </div>
      </div>
      <el-empty v-else description="暂无图谱数据，请先构建图谱" />
      <template #footer>
        <el-button @click="graphDialog.visible = false">关闭</el-button>
        <el-button type="primary" :loading="graphDialog.building" @click="buildGraph">构建/更新图谱</el-button>
      </template>
    </el-dialog>

    <!-- 岗位关联图谱弹窗 -->
    <el-dialog v-model="relationDialog.visible" :title="`关联图谱 - ${relationDialog.jobTitle}`" width="900px" top="4vh" destroy-on-close>
      <div v-if="relationDialog.loading" class="graph-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载关联数据...</span>
      </div>
      <div v-else-if="relationDialog.nodes.length" class="graph-wrapper">
        <div class="graph-toolbar">
          <div class="toolbar-item">
            <span class="toolbar-label">图谱密度</span>
            <el-slider
              v-model="relationDialog.density"
              :min="3"
              :max="20"
              :step="1"
              show-input
              size="small"
              style="width: 320px"
            />
          </div>
          <div class="toolbar-item">
            <el-switch v-model="relationDialog.includePromotion" active-text="晋升" inactive-text="晋升" />
            <el-switch v-model="relationDialog.includeTransfer" active-text="转岗" inactive-text="转岗" style="margin-left: 10px" />
            <el-switch v-model="relationDialog.includeRelated" active-text="相关" inactive-text="相关" style="margin-left: 10px" />
          </div>
          <div class="toolbar-item toolbar-stats">
            <span class="toolbar-label">节点 {{ relationDialog.nodes.length }} / 关系 {{ relationDialog.edges.length }}</span>
          </div>
          <div class="toolbar-item">
            <el-button size="small" @click="relationDialog.jobId && showRelation(relationDialog.jobId)">刷新</el-button>
          </div>
        </div>
        <JobGraphChart
          :nodes="relationDialog.nodes"
          :edges="relationDialog.edges"
          height="480px"
          :highlight-node="relationDialog.jobTitle"
          @node-click="handleGraphNodeClick"
        />
      </div>
      <el-empty v-else description="暂无关联数据" />
      <template #footer>
        <el-button @click="relationDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 图谱节点岗位信息悬浮窗 -->
    <el-dialog v-model="nodeInfoDialog.visible" :title="`岗位信息 - ${nodeInfoDialog.title || '节点详情'}`" width="620px" top="10vh" destroy-on-close>
      <div v-if="nodeInfoDialog.loading" class="graph-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载岗位信息...</span>
      </div>
      <template v-else-if="nodeInfoDialog.row">
        <div class="detail-block">
          <h4>基本信息</h4>
          <p><strong>职位</strong>：{{ displayTitle(nodeInfoDialog.row) }}</p>
          <p><strong>公司</strong>：{{ displayCompany(nodeInfoDialog.row) }}</p>
          <p><strong>行业</strong>：{{ displayIndustry(nodeInfoDialog.row) }}</p>
          <p><strong>地点</strong>：{{ displayLocation(nodeInfoDialog.row) || '—' }}</p>
          <p><strong>薪资</strong>：{{ displaySalary(nodeInfoDialog.row) || '—' }}</p>
        </div>
        <div class="detail-block">
          <h4>职位描述</h4>
          <div class="detail-text">{{ nodeInfoDialog.row.job?.description || nodeInfoDialog.row.description || '—' }}</div>
        </div>
        <div class="detail-block">
          <h4>任职要求</h4>
          <div class="detail-text">{{ nodeInfoDialog.row.job?.requirements || '—' }}</div>
        </div>
      </template>
      <el-empty v-else description="未找到该岗位的详细信息" />
      <template #footer>
        <el-button @click="nodeInfoDialog.visible = false">关闭</el-button>
        <el-button
          v-if="nodeInfoDialog.row?.id"
          type="primary"
          link
          @click="showProfile(nodeInfoDialog.row.id)"
        >
          查看画像
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Upload, Loading, Collection, Document, Checked, User, Share, Connection, Filter } from '@element-plus/icons-vue'
import { jobsApi } from '@/api/jobs'
import { graphApi } from '@/api/graph'
import { useAuthStore } from '@/stores/auth'
import JobGraphChart from '@/components/charts/JobGraphChart.vue'

const auth = useAuthStore()
const isAdmin = computed(() => auth.isAdmin)

const loading = ref(false)
const batchLoading = ref(false)
const importLoading = ref(false)
const list = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(12)
const keyword = ref('')
const industryFilter = ref('')

// 高级筛选
const advancedFilterVisible = ref(false)
const filterForm = reactive({
  salaryRange: '',
  experience: '',
  education: '',
  companySize: '',
  companyType: '',
  jobType: ''
})

const detail = reactive({
  open: false,
  title: '岗位详情',
  row: null,
})

const formDialog = reactive({
  visible: false,
  title: '',
  mode: 'create',
  id: null,
  saving: false,
  job: {
    title: '',
    companyName: '',
    industry: '',
    location: '',
    salaryRange: '',
    description: '',
    requirements: '',
    companySize: '',
    companyType: '',
    jobCode: '',
  },
  profileJsonStr: '{}',
})

const textDialog = reactive({
  visible: false,
  title: '',
  content: '',
})

const profileDialog = reactive({
  visible: false,
  loading: false,
  data: null,
})

const graphDialog = reactive({
  visible: false,
  loading: false,
  building: false,
  nodes: [],
  edges: [],
})

const relationDialog = reactive({
  jobId: null,
  visible: false,
  loading: false,
  jobTitle: '',
  nodes: [],
  edges: [],
  density: 10,
  includePromotion: true,
  includeTransfer: true,
  includeRelated: true,
})

const nodeInfoDialog = reactive({
  visible: false,
  loading: false,
  title: '',
  row: null,
})

const industryOptions = ref([])

const pagedList = computed(() => list.value || [])

function displayTitle(row) {
  return row.job?.title || row.title || '—'
}
function displayCompany(row) {
  return row.job?.companyName || '—'
}
function displayIndustry(row) {
  return row.job?.industry || row.industry || '—'
}
function displayLocation(row) {
  return row.job?.location || ''
}
function displaySalary(row) {
  return row.job?.salaryRange || ''
}

async function handleImportFile(upload) {
  const file = upload.raw
  if (!file) return
  
  if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
    ElMessage.error('只支持Excel文件（.xlsx或.xls）')
    return
  }

  importLoading.value = true
  try {
    const { data } = await jobsApi.uploadImport(file)
    if (data.taskId) {
      ElMessage.success(`导入任务已提交，正在处理中...`)
      await pollImportStatus(data.taskId)
    } else {
      ElMessage.success(data.message || '导入成功')
      currentPage.value = 1
      await load()
      await loadIndustryOptions()
    }
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || '导入失败')
  } finally {
    importLoading.value = false
  }
}

async function pollImportStatus(taskId, interval = 2000, maxRetries = 60) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const { data: task } = await jobsApi.importStatus(taskId)
      if (task.status === 'completed') {
        const msg = `导入完成！成功: ${task.successCount}，跳过: ${task.skipCount}，失败: ${task.errorCount}`
        ElMessage.success(msg)
        currentPage.value = 1
        await load()
        await loadIndustryOptions()
        return
      } else if (task.status === 'failed') {
        ElMessage.error(`导入失败: ${task.message || '未知错误'}`)
        return
      }
    } catch (e) {
      // 轮询请求失败，继续等待
    }
    await new Promise(resolve => setTimeout(resolve, interval))
  }
  ElMessage.warning('导入处理超时，请稍后手动刷新页面查看结果')
}

async function load() {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      size: pageSize.value,
    }
    if (keyword.value?.trim()) params.keyword = keyword.value.trim()
    if (industryFilter.value) params.industry = industryFilter.value
    
    // 添加高级筛选条件
    if (filterForm.salaryRange) params.salaryRange = filterForm.salaryRange
    if (filterForm.experience) params.experience = filterForm.experience
    if (filterForm.education) params.education = filterForm.education
    if (filterForm.companySize) params.companySize = filterForm.companySize
    if (filterForm.companyType) params.companyType = filterForm.companyType
    if (filterForm.jobType) params.jobType = filterForm.jobType
    
    const { data } = await jobsApi.listPaged(params)
    list.value = data?.list || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

// 高级筛选方法
function toggleAdvancedFilter() {
  advancedFilterVisible.value = !advancedFilterVisible.value
}

function resetFilter() {
  filterForm.salaryRange = ''
  filterForm.experience = ''
  filterForm.education = ''
  filterForm.companySize = ''
  filterForm.companyType = ''
  filterForm.jobType = ''
}

function applyFilter() {
  currentPage.value = 1
  load()
  advancedFilterVisible.value = false
}

function handlePageChange(page) {
  currentPage.value = page
  load()
}

function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1
  load()
}

// 搜索和筛选变化时重置到第一页
watch([keyword, industryFilter], () => {
  currentPage.value = 1
  load()
})

// 加载行业选项（一次性获取）
async function loadIndustryOptions() {
  try {
    const { data } = await jobsApi.list()
    const allJobs = data || []
    const s = new Set()
    for (const r of allJobs) {
      const ind = r.job?.industry || r.industry
      if (ind) s.add(ind)
    }
    industryOptions.value = [...s].sort()
  } catch {
    industryOptions.value = []
  }
}

function openDetail(row) {
  detail.row = row
  detail.title = displayTitle(row)
  detail.open = true
}

function normalizeTitle(s) {
  return String(s || '').trim().toLowerCase()
}

function titleEquals(row, title) {
  return normalizeTitle(displayTitle(row)) === normalizeTitle(title)
}

async function findJobByTitle(title) {
  const t = String(title || '').trim()
  if (!t) return null

  // 先从当前页数据中找，避免额外请求
  const local = (list.value || []).find((r) => titleEquals(r, t))
  if (local) return local

  // 当前页没有时，按关键词拉取候选后再做精确匹配
  try {
    const { data } = await jobsApi.listPaged({ page: 1, size: 20, keyword: t })
    const rows = data?.list || []
    const exact = rows.find((r) => titleEquals(r, t))
    return exact || rows[0] || null
  } catch {
    return null
  }
}

async function handleGraphNodeClick(node) {
  const title = String(node?.name || node?.label || '').trim()
  if (!title) return
  nodeInfoDialog.visible = true
  nodeInfoDialog.loading = true
  nodeInfoDialog.title = title
  nodeInfoDialog.row = null
  const row = await findJobByTitle(title)
  nodeInfoDialog.row = row || null
  nodeInfoDialog.loading = false
}

function openEditFromDetail() {
  if (!detail.row) return
  detail.open = false
  openEdit(detail.row)
}

function resetJobForm() {
  formDialog.job = {
    title: '',
    companyName: '',
    industry: '',
    location: '',
    salaryRange: '',
    description: '',
    requirements: '',
    companySize: '',
    companyType: '',
    jobCode: '',
  }
  formDialog.profileJsonStr = '{}'
}

function openCreate() {
  if (!isAdmin.value) return
  formDialog.mode = 'create'
  formDialog.title = '新建岗位'
  formDialog.id = null
  resetJobForm()
  formDialog.visible = true
}

function openEdit(row) {
  formDialog.mode = 'edit'
  formDialog.title = '编辑岗位'
  formDialog.id = row.id
  const j = row.job || {}
  formDialog.job = {
    title: j.title || row.title || '',
    companyName: j.companyName || '',
    industry: j.industry || row.industry || '',
    location: j.location || '',
    salaryRange: j.salaryRange || '',
    description: j.description || row.description || '',
    requirements: j.requirements || '',
    companySize: j.companySize || '',
    companyType: j.companyType || '',
    jobCode: j.jobCode || '',
  }
  formDialog.profileJsonStr = JSON.stringify(row.profileJson || row.profile || {}, null, 2)
  formDialog.visible = true
}

function buildBody() {
  let profileJson = {}
  try {
    profileJson = JSON.parse(formDialog.profileJsonStr || '{}')
  } catch {
    throw new Error('profileJson 格式错误')
  }
  return {
    job: { ...formDialog.job },
    profileJson,
  }
}

async function saveJob() {
  if (!formDialog.job.title?.trim()) {
    ElMessage.warning('请填写职位名称')
    return
  }
  let body
  try {
    body = buildBody()
  } catch (e) {
    ElMessage.error(e.message)
    return
  }
  formDialog.saving = true
  try {
    if (formDialog.mode === 'create') {
      await jobsApi.create(body)
      ElMessage.success('创建成功')
    } else {
      await jobsApi.update(formDialog.id, body)
      ElMessage.success('已保存')
    }
    formDialog.visible = false
    await load()
    await loadIndustryOptions()
  } catch (e) {
    if (e !== 'cancel' && e?.message !== 'cancel') {
      console.error('保存失败:', e)
      const status = e?.response?.status
      if (status === 404) {
        ElMessage.error('岗位不存在或已被删除，请刷新页面')
      } else {
        ElMessage.error(e?.response?.data?.message || '保存失败')
      }
    }
  } finally {
    formDialog.saving = false
  }
}

async function remove(row) {
  if (!isAdmin.value) return
  try {
    await ElMessageBox.confirm(`确定删除岗位「${displayTitle(row)}」？`, '确认', { type: 'warning' })
    await jobsApi.remove(row.id)
    ElMessage.success('已删除')
    detail.open = false
    await load()
    await loadIndustryOptions()
  } catch (e) {
    if (e !== 'cancel' && e?.message !== 'cancel') {
      console.error('删除失败:', e)
      ElMessage.error('删除失败，请重试')
    }
  }
}

async function showProfile(id) {
  profileDialog.visible = true
  profileDialog.loading = true
  profileDialog.data = null
  try {
    const { data } = await jobsApi.profile(id)
    profileDialog.data = data
  } catch {
    profileDialog.data = null
  } finally {
    profileDialog.loading = false
  }
}

// 格式化薪资
function formatSalary(salary) {
  if (!salary) return '—'
  const min = salary.min || 0
  const max = salary.max || 0
  const unit = salary.period === 'year' ? '万/年' : 'K/月'
  if (min && max) {
    return `${min}-${max}${unit}`
  }
  return min ? `${min}${unit}` : '面议'
}

// 格式化经验
function formatExperience(exp) {
  if (!exp) return '—'
  const parts = []
  if (exp.minYears || exp.maxYears) {
    if (exp.minYears && exp.maxYears) {
      parts.push(`${exp.minYears}-${exp.maxYears}年`)
    } else if (exp.minYears) {
      parts.push(`${exp.minYears}年以上`)
    } else if (exp.maxYears) {
      parts.push(`${exp.maxYears}年以内`)
    }
  }
  if (exp.level) {
    parts.push(exp.level)
  }
  return parts.join(' · ') || '不限'
}

// 格式化学历
function formatEducation(edu) {
  if (!edu) return '—'
  const parts = []
  if (edu.degree) parts.push(edu.degree)
  if (edu.major) parts.push(edu.major)
  return parts.join(' · ') || '不限'
}

// 检查是否有技能数据
function hasSkills(skills) {
  return skills && (skills.hardSkills?.length || skills.softSkills?.length)
}

async function showSimilar(id) {
  textDialog.title = '相似岗位'
  textDialog.content = '加载中…'
  textDialog.visible = true
  try {
    const { data } = await jobsApi.similar(id, 8)
    if (!data || !data.length) {
      textDialog.content = '暂无相似岗位'
      return
    }
    // 格式化为可读列表
    const lines = data.map((item, idx) => {
      const title = item.job?.title || item.title || '未知'
      const company = item.job?.companyName || '—'
      const industry = item.job?.industry || item.industry || '—'
      const salary = item.job?.salaryRange || '—'
      return `${idx + 1}. 【${title}】\n   公司: ${company}  |  行业: ${industry}  |  薪资: ${salary}`
    })
    textDialog.content = lines.join('\n\n')
  } catch {
    textDialog.content = '加载失败'
  }
}

async function showTrend(id) {
  textDialog.title = '岗位趋势'
  textDialog.content = '加载中…'
  textDialog.visible = true
  try {
    const { data } = await jobsApi.trend(id)
    textDialog.content = data
  } catch {
    textDialog.content = '加载失败'
  }
}

async function batchProfiles() {
  batchLoading.value = true
  try {
    const { data } = await jobsApi.batchProfiles()
    ElMessage.success(typeof data === 'string' ? data : (data?.message || '已启动'))
  } finally {
    batchLoading.value = false
  }
}

// ============ 岗位图谱 ============

async function showGraph() {
  graphDialog.visible = true
  graphDialog.loading = true
  graphDialog.nodes = []
  graphDialog.edges = []
  try {
    const { data } = await graphApi.getGraph()
    if (!data) {
      graphDialog.loading = false
      return
    }
    const nodesMap = data.nodes || {}
    const edgesMap = data.edges || {}
    const allNodes = nodesMap.all || []
    const allEdges = edgesMap.all || []

    graphDialog.nodes = allNodes.map((n) => ({
      id: n.id || '',
      name: n.name || n.title || n.job_name || '',
      label: n.label || n.name || n.title || n.job_name || '',
      category: n.category || n.industry || '默认',
      level: n.level || '',
      value: {
        level: n.level || '',
        salary: (n.minSalary != null || n.maxSalary != null || n.min_salary != null || n.max_salary != null)
          ? `${n.minSalary || n.min_salary || '?'}-${n.maxSalary || n.max_salary || '?'}` : '',
        skills: n.coreSkills || n.core_skills || n.requiredSkills || '',
      },
    }))

    graphDialog.edges = allEdges.map((e) => ({
      source: e.source || e.from_node || '',
      target: e.target || e.to_node || '',
      relation: e.relationship_type || e.relation || e.type || '',
    }))
  } catch (err) {
    console.warn('加载图谱失败:', err)
  } finally {
    graphDialog.loading = false
  }
}

async function buildGraph() {
  graphDialog.building = true
  try {
    await graphApi.build()
    ElMessage.success('图谱构建成功，正在加载...')
    await showGraph()
  } catch (err) {
    ElMessage.error('图谱构建失败: ' + (err?.response?.data?.message || err.message || '未知错误'))
  } finally {
    graphDialog.building = false
  }
}

// ============ 关联图谱 ============

let relationReloadTimer = null

async function reloadRelation() {
  const jobId = relationDialog.jobId
  if (!jobId) return
  relationDialog.loading = true
  relationDialog.nodes = []
  relationDialog.edges = []

  try {
    const density = relationDialog.density
    const title = relationDialog.jobTitle || `岗位${jobId}`

    // 1) 先拿“层级扩散”子图（nodes + edges）
    const { data: subgraph } = await graphApi.expandAround(jobId, {
      density,
      includePromotion: relationDialog.includePromotion,
      includeTransfer: relationDialog.includeTransfer,
    })

    const nodes = Array.isArray(subgraph?.nodes) ? subgraph.nodes : []
    const edges = Array.isArray(subgraph?.edges) ? subgraph.edges : []

    // 2) 可选叠加“相关岗位”作为额外一圈（不做二次扩散）
    if (relationDialog.includeRelated) {
      const { data: relatedJobs } = await graphApi.getRelated(jobId, density)
      const nodeSet = new Set(nodes.map((n) => n.name || n.label))
      for (const rj of relatedJobs || []) {
        const t = String(rj || '').trim()
        if (!t) continue
        if (!nodeSet.has(t)) {
          nodes.push({ name: t, label: t, category: '默认', symbolSize: 35, value: {} })
          nodeSet.add(t)
        }
        edges.push({ source: title, target: t, relation: 'SIMILAR' })
      }
    }

    // 3) 确保中心点存在
    if (!nodes.some((n) => (n.name || n.label) === title)) {
      nodes.unshift({ name: title, label: title, category: '当前岗位', symbolSize: 55, value: {} })
    }

    relationDialog.nodes = nodes
    relationDialog.edges = edges
  } catch (err) {
    console.warn('加载关联图谱失败:', err)
  } finally {
    relationDialog.loading = false
  }
}

async function showRelation(jobId) {
  relationDialog.jobId = jobId
  let title = `岗位${jobId}`
  try {
    const { data: row } = await jobsApi.get(jobId)
    if (row) title = row.job?.title || row.title || title
  } catch { /* fallback to id */ }
  relationDialog.jobTitle = title
  relationDialog.visible = true
  await reloadRelation()
}

watch(
  () => [relationDialog.visible, relationDialog.jobId, relationDialog.density, relationDialog.includePromotion, relationDialog.includeTransfer, relationDialog.includeRelated],
  () => {
    if (!relationDialog.visible || !relationDialog.jobId) return
    if (relationReloadTimer) clearTimeout(relationReloadTimer)
    relationReloadTimer = setTimeout(() => reloadRelation(), 250)
  }
)

onMounted(() => {
  load()
  loadIndustryOptions()
})
</script>

<style scoped>
.jobs-page {
  max-width: 1280px;
}

.jobs-hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.hero-actions {
  display: flex;
  gap: 8px;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
  padding: 14px 16px;
}

.advanced-filter {
  margin-bottom: 16px;
  padding: 20px;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.filter-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.filter-row {
  margin-bottom: 16px;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(148, 163, 184, 0.15);
}

.search-input {
  flex: 1;
  min-width: 220px;
  max-width: 480px;
}

.card-grid {
  margin-bottom: 24px;
}

.job-card {
  border-radius: var(--cp-radius);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
  padding: 16px 16px 14px;
  min-height: 132px;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
  margin-bottom: 14px;
}

.card-grid :deep(.el-col:nth-child(4n + 1)) .job-card {
  background: linear-gradient(160deg, rgba(239, 246, 255, 0.95) 0%, rgba(255, 255, 255, 0.92) 100%);
}

.card-grid :deep(.el-col:nth-child(4n + 2)) .job-card {
  background: linear-gradient(160deg, rgba(240, 253, 250, 0.9) 0%, rgba(255, 255, 255, 0.92) 100%);
}

.card-grid :deep(.el-col:nth-child(4n + 3)) .job-card {
  background: linear-gradient(160deg, rgba(253, 242, 248, 0.88) 0%, rgba(255, 255, 255, 0.92) 100%);
}

.card-grid :deep(.el-col:nth-child(4n + 4)) .job-card {
  background: linear-gradient(160deg, rgba(255, 251, 235, 0.92) 0%, rgba(255, 255, 255, 0.94) 100%);
}

.job-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 36px rgba(99, 102, 241, 0.1);
}

.job-card-title {
  font-weight: 700;
  font-size: 1rem;
  color: var(--cp-text);
  margin-bottom: 6px;
  line-height: 1.35;
}

.job-card-sub {
  color: var(--cp-muted);
  font-size: 0.88rem;
  margin-bottom: 10px;
}

.job-card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.8rem;
  color: var(--cp-muted);
}

.job-card-salary {
  margin-top: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--cp-accent);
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

.detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding-top: 8px;
  border-top: 1px solid rgba(148, 163, 184, 0.2);
}

/* 岗位画像样式 */
.profile-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px;
  color: var(--cp-muted);
  font-size: 1rem;
}

.profile-container {
  padding: 8px 0;
}

.profile-header {
  text-align: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.profile-title {
  margin: 0 0 12px;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--cp-text);
}

.profile-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.profile-summary {
  display: flex;
  justify-content: center;
  gap: 32px;
  padding: 16px;
  margin-bottom: 20px;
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
  color: var(--cp-text);
}

.profile-section {
  margin-bottom: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 12px;
  font-size: 1rem;
  font-weight: 600;
  color: var(--cp-text);
}

.section-title .el-icon {
  color: var(--cp-accent);
}

.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.skill-group {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 10px;
  padding: 14px;
  border: 1px solid rgba(148, 163, 184, 0.12);
}

.skill-type {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--cp-muted);
  margin-bottom: 10px;
}

.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-tag {
  font-size: 0.85rem;
}

.item-list {
  margin: 0;
  padding-left: 20px;
}

.item-list li {
  position: relative;
  margin-bottom: 8px;
  line-height: 1.6;
  color: var(--cp-text);
  font-size: 0.9rem;
}

.item-list li::marker {
  color: var(--cp-accent);
}

.profile-section.two-col {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.info-card {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.9) 100%);
  border-radius: 10px;
  padding: 16px;
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.info-card-title {
  margin: 0 0 10px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--cp-accent);
}

.info-card-content {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--cp-text);
}

.suitable-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.suitable-tag {
  font-size: 0.85rem;
}

.profile-empty {
  text-align: center;
  padding: 40px;
  color: var(--cp-muted);
}

/* 图谱相关样式 */
.graph-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 60px;
  color: var(--cp-muted);
  font-size: 1rem;
}

.graph-wrapper {
  padding: 4px 0;
}

.graph-legend {
  display: flex;
  gap: 20px;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-size: 0.85rem;
  color: var(--cp-muted);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-line {
  display: inline-block;
  width: 24px;
  height: 3px;
  border-radius: 2px;
}

.graph-summary {
  text-align: center;
  padding: 8px;
  font-size: 0.85rem;
  color: var(--cp-muted);
}

.graph-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 10px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.02);
}

.toolbar-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.toolbar-label {
  font-size: 12px;
  color: rgba(100, 116, 139, 0.95);
  white-space: nowrap;
}

.pagination-bar {
  display: flex;
  justify-content: center;
  padding: 16px 0 8px;
}
</style>
