import http from './http'

export const jobsApi = {
  list: () => http.get('/api/jobs'),
  listPaged: (params) => http.get('/api/jobs/paged', { params }),
  get: (id) => http.get(`/api/jobs/${id}`),
  create: (body) => http.post('/api/jobs', body),
  update: (id, body) => http.put(`/api/jobs/${id}`, body),
  remove: (id) => http.delete(`/api/jobs/${id}`),
  profile: (id) => http.get(`/api/jobs/${id}/profile`),
  batchProfiles: () => http.post('/api/jobs/profiles/batch-generate'),
  similar: (id, limit = 5) => http.get(`/api/jobs/${id}/similar`, { params: { limit } }),
  trend: (id) => http.get(`/api/jobs/${id}/trend`),

  // 数据导入接口
  uploadImport: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return http.post('/api/jobs/import/upload', formData)
  },
  importFromFile: (path) => http.post('/api/jobs/import/from-file', null, {
    params: { path }
  }),
  importStatus: (taskId) => http.get(`/api/jobs/import/status/${taskId}`),
}
