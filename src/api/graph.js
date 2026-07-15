import http from './http'

export const graphApi = {
  // 获取默认图谱
  // 注意：后端映射是 @GetMapping("/")，但在 Spring Boot 3 下尾部斜杠可能导致 404，
  // 这里统一使用不带尾部斜杠的路径。
  getGraph: () => http.get('/api/graph'),

  // 获取图谱摘要
  getSummary: () => http.get('/api/graph/summary'),

  // 获取所有图谱
  getAll: () => http.get('/api/graph/all'),

  // 按行业获取图谱
  getByIndustry: (industry) => http.get(`/api/graph/industry/${industry}`),

  // 获取岗位垂直发展路径（晋升）
  getVerticalPath: (jobId, limit = 8) => http.get(`/api/graph/vertical/${jobId}`, { params: { limit } }),

  // 获取岗位水平发展路径（转岗）
  getHorizontalPath: (jobId, limit = 12) => http.get(`/api/graph/horizontal/${jobId}`, { params: { limit } }),

  // 查找相关岗位
  getRelated: (jobId, limit = 5) => http.get(`/api/graph/related/${jobId}`, { params: { limit } }),

  // 查找技能相似岗位
  getSimilarSkills: (jobId, limit = 5) => http.get(`/api/graph/similar-skills/${jobId}`, { params: { limit } }),

  // 关联图谱：以岗位为中心按跳数外扩（density 越大越“密”）
  expandAround: (jobId, { density = 10, includePromotion = true, includeTransfer = true } = {}) =>
    http.get(`/api/graph/expand/${jobId}`, { params: { density, includePromotion, includeTransfer } }),

  // 岗位集群分析
  getClusters: () => http.get('/api/graph/clusters'),

  // 构建图谱
  build: () => http.post('/api/graph/build'),
}
