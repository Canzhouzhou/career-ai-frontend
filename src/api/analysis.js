import http from './http'

export const analysisApi = {
  /** 技能热图：横轴技能 + 纵轴评估维度，大模型返回 matrix[row][col] 匹配强度 */
  skillHeatmapMatrix: (body) => http.post('/api/analysis/me/skill-heatmap', body),
  /** 学生能力分布热力图：横轴岗位技能、纵轴固定掌握程度、逐格大模型 */
  studentAbilityHeatmap: (body) => http.post('/api/analysis/me/student-ability-heatmap', body),
  myCompetency: () => http.get('/api/analysis/me/competency'),
  myGap: (jobId) => http.get(`/api/analysis/me/gap/${jobId}`),
  myComprehensive: (jobId) =>
    http.get('/api/analysis/me/comprehensive', {
      params: jobId != null && jobId !== '' ? { jobId } : {},
    }),
  competency: (studentId) => http.get(`/api/analysis/competency/${studentId}`),
  gap: (studentId, jobId) => http.get(`/api/analysis/gap/${studentId}/${jobId}`),
  industryTrend: (industry) => http.get(`/api/analysis/trend/industry/${industry}`),
  jobTrend: (jobId) => http.get(`/api/analysis/trend/job/${jobId}`),
  skillsTrend: () => http.get('/api/analysis/trend/skills'),
  salaryTrend: (jobId) => http.get(`/api/analysis/trend/salary/${jobId}`),
  comprehensive: (studentId, jobId) =>
    http.get(`/api/analysis/comprehensive/${studentId}`, {
      params: jobId != null ? { jobId } : {},
    }),
}
