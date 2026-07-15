<template>
  <div class="page-shell">
    <div class="toolbar">
      <div>
        <h1 class="page-title">学生档案</h1>
        <p class="page-desc">维护学生画像数据，支持能力评估与完整度检测。</p>
      </div>
      <el-button type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon>
        新建档案
      </el-button>
    </div>

    <div class="students-container">
      <div v-if="selectedStudent" class="student-profile">
        <div class="profile-card">
          <div class="profile-header">
            <div class="avatar">
              {{ student.name ? student.name.charAt(0) : '?' }}
            </div>
            <div class="profile-info">
              <h2>{{ student.name }}</h2>
              <p class="student-id">学号: {{ student.userId }}</p>
            </div>
          </div>
          <div class="profile-details">
            <div class="detail-item">
              <el-icon class="detail-icon"><School /></el-icon>
              <span class="detail-label">大学</span>
              <span class="detail-value">{{ student.university }}</span>
            </div>
            <div class="detail-item">
              <el-icon class="detail-icon"><Notebook /></el-icon>
              <span class="detail-label">专业</span>
              <span class="detail-value">{{ student.major }}</span>
            </div>
            <div class="detail-item">
              <el-icon class="detail-icon"><Document /></el-icon>
              <span class="detail-label">学历</span>
              <span class="detail-value">{{ student.education }}</span>
            </div>
            <div class="detail-item">
              <el-icon class="detail-icon"><DataAnalysis /></el-icon>
              <span class="detail-label">GPA</span>
              <span class="detail-value">{{ student.gpa }}</span>
            </div>
            <div class="detail-item">
              <el-icon class="detail-icon"><Briefcase /></el-icon>
              <span class="detail-label">经验</span>
              <span class="detail-value">{{ student.experience }}</span>
            </div>
          </div>
          <div class="completeness-section">
            <div class="completeness-header">
              <span class="completeness-label">档案完整度</span>
              <span class="completeness-value">{{ student.completeness }}%</span>
            </div>
            <el-progress 
              :percentage="student.completeness" 
              :stroke-width="8" 
              :color="completenessColor"
            />
          </div>
          <div class="updated-at">
            最后更新: {{ formatTime(student.updatedAt) }}
          </div>
        </div>

        <div class="profile-content">
          <el-tabs v-model="activeTab" type="card">
            <el-tab-pane label="技能与证书" name="skills">
              <div class="skills-section">
                <h3>技术栈 · 熟练度</h3>
                <div class="skills-tags">
                  <el-tag 
                    v-for="skill in student.skills" 
                    :key="skill.name" 
                    :type="getSkillType(skill.proficiency)"
                    effect="plain"
                  >
                    {{ skill.name }} {{ skill.proficiency }}
                  </el-tag>
                </div>
                <h3 class="mt-4">认证证书</h3>
                <div class="certificates-list">
                  <div v-for="cert in student.certificates" :key="cert.name" class="certificate-item">
                    <el-icon class="cert-icon"><Document /></el-icon>
                    <span>{{ cert.name }}</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="项目经历" name="projects">
              <div class="projects-section">
                <div v-for="project in student.projects" :key="project.name" class="project-item">
                  <h4>{{ project.name }}</h4>
                  <p v-if="project.description">{{ project.description }}</p>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="实习经历" name="internships">
              <div class="internships-section">
                <div v-for="internship in student.internships" :key="internship.company" class="internship-item">
                  <h4>{{ internship.company }} - {{ internship.position }}</h4>
                  <p v-if="internship.description">{{ internship.description }}</p>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="原始简历" name="resume">
              <div class="resume-section">
                <el-collapse>
                  <el-collapse-item title="基本信息">
                    <div class="resume-item">
                      <span class="resume-label">姓名:</span>
                      <span class="resume-value">{{ student.name || '未设置' }}</span>
                    </div>
                    <div class="resume-item">
                      <span class="resume-label">大学:</span>
                      <span class="resume-value">{{ student.university || '未设置' }}</span>
                    </div>
                    <div class="resume-item">
                      <span class="resume-label">专业:</span>
                      <span class="resume-value">{{ student.major || '未设置' }}</span>
                    </div>
                    <div class="resume-item">
                      <span class="resume-label">学历:</span>
                      <span class="resume-value">{{ student.education || '未设置' }}</span>
                    </div>
                    <div class="resume-item">
                      <span class="resume-label">GPA:</span>
                      <span class="resume-value">{{ student.gpa || '未设置' }}</span>
                    </div>
                    <div class="resume-item">
                      <span class="resume-label">经验:</span>
                      <span class="resume-value">{{ student.experience || '未设置' }}</span>
                    </div>
                  </el-collapse-item>
                  <el-collapse-item title="技能列表">
                    <div v-if="student.skills && student.skills.length > 0">
                      <div v-for="skill in student.skills" :key="skill.name" class="resume-item">
                        <span class="resume-label">{{ skill.name }}:</span>
                        <span class="resume-value">{{ skill.proficiency }}</span>
                      </div>
                    </div>
                    <div v-else class="empty-state">暂无技能信息</div>
                  </el-collapse-item>
                  <el-collapse-item title="证书列表">
                    <div v-if="student.certificates && student.certificates.length > 0">
                      <div v-for="cert in student.certificates" :key="cert.name" class="resume-item">
                        <span class="resume-label">证书:</span>
                        <span class="resume-value">{{ cert.name }}</span>
                      </div>
                    </div>
                    <div v-else class="empty-state">暂无证书信息</div>
                  </el-collapse-item>
                  <el-collapse-item title="项目经历">
                    <div v-if="student.projects && student.projects.length > 0">
                      <div v-for="project in student.projects" :key="project.name" class="resume-item">
                        <span class="resume-label">项目:</span>
                        <span class="resume-value">{{ project.name }}</span>
                        <div v-if="project.description" class="resume-description">{{ project.description }}</div>
                      </div>
                    </div>
                    <div v-else class="empty-state">暂无项目经历</div>
                  </el-collapse-item>
                  <el-collapse-item title="实习经历">
                    <div v-if="student.internships && student.internships.length > 0">
                      <div v-for="internship in student.internships" :key="internship.company" class="resume-item">
                        <span class="resume-label">实习:</span>
                        <span class="resume-value">{{ internship.company }} - {{ internship.position }}</span>
                        <div v-if="internship.description" class="resume-description">{{ internship.description }}</div>
                      </div>
                    </div>
                    <div v-else class="empty-state">暂无实习经历</div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </el-tab-pane>
            <el-tab-pane label="能力画像" name="ability">
              <div class="ability-section">
                <h3>核心能力评估</h3>
                <div class="ability-grid">
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><Reading /></el-icon>
                      <h4>学习能力</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.learning }}分</div>
                    <el-progress :percentage="ability.data.learning" :stroke-width="10" />
                    <p class="ability-desc">具有较强的学习能力，能够快速掌握新技术。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><Lightning /></el-icon>
                      <h4>创新思维</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.innovation }}分</div>
                    <el-progress :percentage="ability.data.innovation" :stroke-width="10" />
                    <p class="ability-desc">在项目中展现出一定的创新性思维和解决问题的能力。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><Avatar /></el-icon>
                      <h4>团队合作</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.teamwork }}分</div>
                    <el-progress :percentage="ability.data.teamwork" :stroke-width="10" />
                    <p class="ability-desc">具有良好的团队协作精神，能与团队成员高效配合。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><ChatLineRound /></el-icon>
                      <h4>沟通表达</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.communication }}分</div>
                    <el-progress :percentage="ability.data.communication" :stroke-width="10" />
                    <p class="ability-desc">沟通表达清晰，能够有效地传递信息和想法。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><Tools /></el-icon>
                      <h4>专业技能</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.professional }}分</div>
                    <el-progress :percentage="ability.data.professional" :stroke-width="10" />
                    <p class="ability-desc">具备扎实的专业技能，能够胜任相关工作任务。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><Briefcase /></el-icon>
                      <h4>项目经验</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.project }}分</div>
                    <el-progress :percentage="ability.data.project" :stroke-width="10" />
                    <p class="ability-desc">具有一定的项目经验，能够参与项目的设计和开发。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><OfficeBuilding /></el-icon>
                      <h4>实习经历</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.internship }}分</div>
                    <el-progress :percentage="ability.data.internship" :stroke-width="10" />
                    <p class="ability-desc">有相关实习经历，了解行业工作流程和实践要求。</p>
                  </div>
                  <div class="ability-card">
                    <div class="ability-header">
                      <el-icon class="ability-icon"><Document /></el-icon>
                      <h4>学术能力</h4>
                    </div>
                    <div class="ability-score">{{ ability.data.academic }}分</div>
                    <el-progress :percentage="ability.data.academic" :stroke-width="10" />
                    <p class="ability-desc">具备良好的学术素养，能够理解和应用专业知识。</p>
                  </div>
                </div>
                
                <h3 class="mt-4">能力雷达图</h3>
                <div class="radar-container">
                  <v-chart 
                    class="radar-chart" 
                    :option="radarOption"
                  />
                </div>
                
                <h3 class="mt-4">能力分布</h3>
                <div class="ability-distribution">
                  <div class="distribution-item">
                    <span class="distribution-label">优秀 (85-100):</span>
                    <span class="distribution-value">{{ getExcellentCount() }}项</span>
                  </div>
                  <div class="distribution-item">
                    <span class="distribution-label">良好 (70-84):</span>
                    <span class="distribution-value">{{ getGoodCount() }}项</span>
                  </div>
                  <div class="distribution-item">
                    <span class="distribution-label">一般 (60-69):</span>
                    <span class="distribution-value">{{ getAverageCount() }}项</span>
                  </div>
                  <div class="distribution-item">
                    <span class="distribution-label">需提升 (0-59):</span>
                    <span class="distribution-value">{{ getPoorCount() }}项</span>
                  </div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>

      <div class="students-list">
        <h3>学生列表</h3>
        <el-table v-loading="loading" :data="list" stripe style="width: 100%">
          <el-table-column prop="userId" label="用户 ID" min-width="120" />
          <el-table-column label="姓名" min-width="150">
            <template #default="{ row }">
              {{ getStudentName(row) }}
            </template>
          </el-table-column>
          <el-table-column prop="completeness" label="完整度" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.completeness != null" type="success" effect="plain">
                {{ row.completeness }}%
              </el-tag>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column prop="updatedAt" label="更新时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.updatedAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280">
            <template #default="{ row }">
              <el-button link type="primary" @click="selectStudent(row)">查看</el-button>
              <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" @click="remove(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="640px" destroy-on-close>
      <el-form label-position="top">
        <el-form-item label="用户 ID (userId)">
          <el-input v-model="dialog.form.userId" :disabled="dialog.mode === 'edit'" placeholder="与业务用户关联的唯一 ID" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="dialog.form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="大学">
          <el-input v-model="dialog.form.university" placeholder="请输入大学" />
        </el-form-item>
        <el-form-item label="专业">
          <el-input v-model="dialog.form.major" placeholder="请输入专业" />
        </el-form-item>
        <el-form-item label="学历">
          <el-select v-model="dialog.form.education" placeholder="请选择学历">
            <el-option label="本科" value="本科" />
            <el-option label="硕士" value="硕士" />
            <el-option label="博士" value="博士" />
          </el-select>
        </el-form-item>
        <el-form-item label="GPA">
          <el-input v-model="dialog.form.gpa" placeholder="例如：3.6/4.0" />
        </el-form-item>
        <el-form-item label="经验">
          <el-input v-model="dialog.form.experience" placeholder="例如：2年实习经验" />
        </el-form-item>
        <el-form-item label="技能">
          <div v-for="(skill, index) in dialog.form.skills" :key="index" class="skill-form-item">
            <el-input v-model="skill.name" placeholder="技能名称" style="width: 120px; margin-right: 8px" />
            <el-select v-model="skill.proficiency" placeholder="熟练度" style="width: 100px; margin-right: 8px">
              <el-option label="熟练" value="熟练" />
              <el-option label="熟悉" value="熟悉" />
              <el-option label="了解" value="了解" />
            </el-select>
            <el-button type="danger" @click="dialog.form.skills.splice(index, 1)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
          <el-button type="primary" @click="dialog.form.skills.push({ name: '', proficiency: '了解' })">
            <el-icon><Plus /></el-icon> 添加技能
          </el-button>
        </el-form-item>
        <el-form-item label="证书">
          <div v-for="(cert, index) in dialog.form.certificates" :key="index" class="cert-form-item">
            <el-input v-model="cert.name" placeholder="证书名称" style="width: 200px; margin-right: 8px" />
            <el-button type="danger" @click="dialog.form.certificates.splice(index, 1)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
          <el-button type="primary" @click="dialog.form.certificates.push({ name: '' })">
            <el-icon><Plus /></el-icon> 添加证书
          </el-button>
        </el-form-item>
        <el-form-item label="项目经历">
          <div v-for="(project, index) in dialog.form.projects" :key="index" class="project-form-item">
            <el-input v-model="project.name" placeholder="项目名称" style="width: 200px; margin-right: 8px" />
            <el-input v-model="project.description" placeholder="项目描述" style="flex: 1; margin-right: 8px" />
            <el-button type="danger" @click="dialog.form.projects.splice(index, 1)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
          <el-button type="primary" @click="dialog.form.projects.push({ name: '', description: '' })">
            <el-icon><Plus /></el-icon> 添加项目
          </el-button>
        </el-form-item>
        <el-form-item label="实习经历">
          <div v-for="(internship, index) in dialog.form.internships" :key="index" class="internship-form-item">
            <el-input v-model="internship.company" placeholder="公司名称" style="width: 150px; margin-right: 8px" />
            <el-input v-model="internship.position" placeholder="职位" style="width: 150px; margin-right: 8px" />
            <el-input v-model="internship.description" placeholder="实习描述" style="flex: 1; margin-right: 8px" />
            <el-button type="danger" @click="dialog.form.internships.splice(index, 1)">
              <el-icon><Delete /></el-icon>
            </el-button>
          </div>
          <el-button type="primary" @click="dialog.form.internships.push({ company: '', position: '', description: '' })">
            <el-icon><Plus /></el-icon> 添加实习
          </el-button>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="dialog.saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, computed, watch } from 'vue'
import {
  School,
  Notebook,
  Document,
  DataAnalysis,
  Briefcase,
  Reading,
  Lightning,
  Avatar,
  ChatLineRound,
  Tools,
  OfficeBuilding
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { studentsApi } from '@/api/students'
import { use } from 'echarts/core'
import { RadarChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'

use([RadarChart, CanvasRenderer])

const loading = ref(false)
const list = ref([])
const selectedStudent = ref(null)
const activeTab = ref('skills')

const student = reactive({
  userId: '',
  name: '',
  university: '',
  major: '',
  education: '',
  gpa: '',
  experience: '',
  completeness: 0,
  updatedAt: null,
  profileJson: {},
  skills: [],
  certificates: [],
  projects: [],
  internships: []
})

const ability = reactive({
  loading: false,
  data: {
    learning: 85,
    innovation: 80,
    teamwork: 90,
    communication: 85,
    professional: 82,
    project: 78,
    internship: 75,
    academic: 80
  },
  radarData: []
})

const dialog = reactive({
  visible: false,
  title: '',
  mode: 'create',
  saving: false,
  form: {
    userId: '',
    name: '',
    university: '',
    major: '',
    education: '',
    gpa: '',
    experience: '',
    skills: [],
    certificates: [],
    projects: [],
    internships: []
  }
})

// 计算属性
const completenessColor = computed(() => {
  const completeness = student.completeness
  if (completeness >= 90) return '#67c23a'
  if (completeness >= 70) return '#e6a23c'
  return '#f56c6c'
})

// 方法
function getSkillType(proficiency) {
  switch (proficiency) {
    case '熟练': return 'success'
    case '熟悉': return 'warning'
    case '了解': return 'info'
    default: return 'info'
  }
}

function getStudentName(row) {
  if (row.profileJson?.name) {
    return row.profileJson.name
  } else if (row.profileJsonStr) {
    try {
      const profileJson = JSON.parse(row.profileJsonStr)
      return profileJson.name || '未设置'
    } catch (e) {
      return '未设置'
    }
  }
  return '未设置'
}

function generateAbilityData() {
  // 生成雷达图数据
  ability.radarData = [
    {
      value: [
        ability.data.learning, 
        ability.data.innovation, 
        ability.data.teamwork, 
        ability.data.communication,
        ability.data.professional,
        ability.data.project,
        ability.data.internship,
        ability.data.academic
      ],
      name: '能力评估'
    }
  ]
}

// 监听学生变化，重新生成能力数据
watch(() => student.userId, (newUserId) => {
  if (newUserId) {
    // 这里可以调用API获取真实的能力数据
    // 目前使用模拟数据
    generateAbilityData()
  }
})

// 雷达图配置
const radarOption = computed(() => {
  return {
    color: ['#409EFF'],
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
      show: false
    },
    radar: {
      indicator: [
        { name: '学习能力', max: 100 },
        { name: '创新思维', max: 100 },
        { name: '团队合作', max: 100 },
        { name: '沟通表达', max: 100 },
        { name: '专业技能', max: 100 },
        { name: '项目经验', max: 100 },
        { name: '实习经历', max: 100 },
        { name: '学术能力', max: 100 }
      ],
      radius: '95%',
      center: ['50%', '50%'],
      axisName: {
        color: '#64748b',
        fontSize: 11,
        padding: [0, 0, 0, 0]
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
        type: 'radar',
        name: '能力评估',
        data: ability.radarData,
        areaStyle: {
          color: 'rgba(56, 189, 248, 0.3)'
        },
        lineStyle: {
          width: 3,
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
        symbolSize: 8,
        animationDuration: 1500,
        animationEasing: 'cubicOut',
        animationDelay: 0,
        roam: true
      }
    ]
  }
})

// 能力分布计算方法
function getExcellentCount() {
  const scores = Object.values(ability.data)
  return scores.filter(score => score >= 85).length
}

function getGoodCount() {
  const scores = Object.values(ability.data)
  return scores.filter(score => score >= 70 && score < 85).length
}

function getAverageCount() {
  const scores = Object.values(ability.data)
  return scores.filter(score => score >= 60 && score < 70).length
}

function getPoorCount() {
  const scores = Object.values(ability.data)
  return scores.filter(score => score < 60).length
}

// 加载学生列表
async function load() {
  loading.value = true
  try {
    const { data } = await studentsApi.list()
    list.value = data || []
  } catch (e) {
    console.error('[Students] 加载失败:', e)
    list.value = []
  } finally {
    loading.value = false
  }
}

// 选择学生
function selectStudent(row) {
  selectedStudent.value = row
  // 解析学生数据
  if (row.profileJson) {
    Object.assign(student, {
      userId: row.userId,
      name: row.profileJson.name || '',
      university: row.profileJson.university || '',
      major: row.profileJson.major || '',
      education: row.profileJson.education || '',
      gpa: row.profileJson.gpa || '',
      experience: row.profileJson.experience || '',
      completeness: row.completeness || 0,
      updatedAt: row.updatedAt,
      skills: row.profileJson.skills || [],
      certificates: row.profileJson.certificates || [],
      projects: row.profileJson.projects || [],
      internships: row.profileJson.internships || []
    })
  } else if (row.profileJsonStr) {
    try {
      const profileJson = JSON.parse(row.profileJsonStr)
      Object.assign(student, {
        userId: row.userId,
        name: profileJson.name || '',
        university: profileJson.university || '',
        major: profileJson.major || '',
        education: profileJson.education || '',
        gpa: profileJson.gpa || '',
        experience: profileJson.experience || '',
        completeness: row.completeness || 0,
        updatedAt: row.updatedAt,
        skills: profileJson.skills || [],
        certificates: profileJson.certificates || [],
        projects: profileJson.projects || [],
        internships: profileJson.internships || []
      })
    } catch (e) {
      console.error('解析profileJsonStr失败:', e)
      Object.assign(student, {
        userId: row.userId,
        name: '',
        university: '',
        major: '',
        education: '',
        gpa: '',
        experience: '',
        completeness: row.completeness || 0,
        updatedAt: row.updatedAt,
        skills: [],
        certificates: [],
        projects: [],
        internships: []
      })
    }
  } else {
    Object.assign(student, {
      userId: row.userId,
      name: '',
      university: '',
      major: '',
      education: '',
      gpa: '',
      experience: '',
      completeness: row.completeness || 0,
      updatedAt: row.updatedAt,
      skills: [],
      certificates: [],
      projects: [],
      internships: []
    })
  }
  // 生成能力数据
  generateAbilityData()
}

// 打开创建对话框
function openCreate() {
  dialog.mode = 'create'
  dialog.title = '新建学生档案'
  dialog.form = {
    userId: '',
    name: '',
    university: '',
    major: '',
    education: '',
    gpa: '',
    experience: '',
    skills: [],
    certificates: [],
    projects: [],
    internships: []
  }
  dialog.visible = true
}

// 打开编辑对话框
function openEdit(row) {
  dialog.mode = 'edit'
  dialog.title = '编辑学生档案'
  if (row.profileJson) {
    dialog.form = {
      userId: row.userId,
      name: row.profileJson.name || '',
      university: row.profileJson.university || '',
      major: row.profileJson.major || '',
      education: row.profileJson.education || '',
      gpa: row.profileJson.gpa || '',
      experience: row.profileJson.experience || '',
      skills: row.profileJson.skills || [],
      certificates: row.profileJson.certificates || [],
      projects: row.profileJson.projects || [],
      internships: row.profileJson.internships || []
    }
  } else if (row.profileJsonStr) {
    try {
      const profileJson = JSON.parse(row.profileJsonStr)
      dialog.form = {
        userId: row.userId,
        name: profileJson.name || '',
        university: profileJson.university || '',
        major: profileJson.major || '',
        education: profileJson.education || '',
        gpa: profileJson.gpa || '',
        experience: profileJson.experience || '',
        skills: profileJson.skills || [],
        certificates: profileJson.certificates || [],
        projects: profileJson.projects || [],
        internships: profileJson.internships || []
      }
    } catch (e) {
      console.error('解析profileJsonStr失败:', e)
      dialog.form = {
        userId: row.userId,
        name: '',
        university: '',
        major: '',
        education: '',
        gpa: '',
        experience: '',
        skills: [],
        certificates: [],
        projects: [],
        internships: []
      }
    }
  } else {
    dialog.form = {
      userId: row.userId,
      name: '',
      university: '',
      major: '',
      education: '',
      gpa: '',
      experience: '',
      skills: [],
      certificates: [],
      projects: [],
      internships: []
    }
  }
  dialog.visible = true
}

// 保存学生档案
async function save() {
  if (!dialog.form.userId?.trim()) {
    ElMessage.warning('请填写 userId')
    return
  }
  
  const profileJson = {
    name: dialog.form.name,
    university: dialog.form.university,
    major: dialog.form.major,
    education: dialog.form.education,
    gpa: dialog.form.gpa,
    experience: dialog.form.experience,
    skills: dialog.form.skills.filter(skill => skill.name),
    certificates: dialog.form.certificates.filter(cert => cert.name),
    projects: dialog.form.projects.filter(project => project.name),
    internships: dialog.form.internships.filter(internship => internship.company)
  }
  
  dialog.saving = true
  try {
    const body = { userId: dialog.form.userId.trim(), profileJson }
    if (dialog.mode === 'create') {
      await studentsApi.create(body)
      ElMessage.success('创建成功')
    } else {
      await studentsApi.update(dialog.form.userId, body)
      ElMessage.success('已保存')
    }
    dialog.visible = false
    load()
  } finally {
    dialog.saving = false
  }
}

// 删除学生档案
async function remove(row) {
  try {
    await ElMessageBox.confirm(`确定删除学生 ${row.userId} ？`, '确认', { type: 'warning' })
    await studentsApi.remove(row.userId)
    ElMessage.success('已删除')
    load()
    if (selectedStudent.value && selectedStudent.value.userId === row.userId) {
      selectedStudent.value = null
    }
  } catch {
    /* cancel */
  }
}

// 格式化时间
function formatTime(t) {
  if (!t) return ''
  let date
  if (Array.isArray(t)) {
    if (t.length >= 7) {
      const milliseconds = Math.min(t[6], 999)
      date = new Date(t[0], t[1] - 1, t[2], t[3], t[4], t[5], milliseconds)
    } else if (t.length >= 6) {
      date = new Date(t[0], t[1] - 1, t[2], t[3], t[4], t[5])
    } else if (t.length >= 3) {
      date = new Date(t[0], t[1] - 1, t[2])
    } else {
      return ''
    }
  } else {
    date = new Date(t)
  }
  if (isNaN(date.getTime())) {
    return ''
  }
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}年${month}月${day}日${hours}时${minutes}分`
}

// 初始化
onMounted(load)
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 16px;
}

.students-container {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

@media (max-width: 1200px) {
  .students-container {
    grid-template-columns: 1fr;
  }
}

.student-profile {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.profile-card {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409EFF, #667EEA);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
}

.profile-info h2 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 600;
}

.student-id {
  margin: 0;
  font-size: 14px;
  color: #606266;
}

.profile-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-icon {
  color: #409EFF;
  font-size: 16px;
}

.detail-label {
  width: 60px;
  font-size: 14px;
  color: #606266;
}

.detail-value {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

.completeness-section {
  margin-bottom: 16px;
}

.completeness-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.completeness-label {
  font-size: 14px;
  color: #606266;
}

.completeness-value {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.updated-at {
  font-size: 12px;
  color: #909399;
  text-align: right;
}

.profile-content {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  min-height: 400px;
}

.skills-section {
  padding: 8px 0;
}

.skills-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.certificates-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.certificate-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #ecf5ff;
  border-radius: 4px;
}

.cert-icon {
  color: #409EFF;
}

.projects-section,
.internships-section {
  padding: 8px 0;
}

.project-item,
.internship-item {
  margin-bottom: 16px;
  padding: 12px;
  background: #ecf5ff;
  border-radius: 4px;
}

.project-item h4,
.internship-item h4 {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
}

.project-item p,
.internship-item p {
  margin: 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
}

.resume-section {
  padding: 8px 0;
}

.resume-item {
  display: flex;
  margin-bottom: 8px;
  font-size: 14px;
}

.resume-label {
  width: 80px;
  font-weight: 500;
  color: #606266;
}

.resume-value {
  flex: 1;
  color: #303133;
}

.resume-description {
  margin-left: 80px;
  margin-top: 4px;
  color: #606266;
  font-size: 13px;
  line-height: 1.4;
}

.empty-state {
  color: #909399;
  font-size: 13px;
  padding: 16px;
  text-align: center;
  background: #fafafa;
  border-radius: 4px;
}

.ability-section {
  padding: 8px 0;
}

.ability-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.ability-card {
  background: #ecf5ff;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.ability-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 12px;
}

.ability-icon {
  font-size: 20px;
  color: #409EFF;
}

.ability-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.ability-score {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 12px;
}

.ability-desc {
  margin-top: 12px;
  font-size: 12px;
  color: #606266;
  line-height: 1.4;
}

.radar-container {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 800px;
  width: 100%;
}

.radar-chart {
  width: 100%;
  height: 800px;
  max-width: 1000px;
}

.ability-distribution {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.distribution-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.distribution-label {
  color: #606266;
}

.distribution-value {
  font-weight: 600;
  color: #303133;
}

.students-list {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  width: 100%;
  min-width: 800px;
}

.el-table {
  min-width: 752px;
}

.students-list h3 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
}

.skill-form-item,
.cert-form-item,
.project-form-item,
.internship-form-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
