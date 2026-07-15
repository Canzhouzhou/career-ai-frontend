import http from './http'

export const resumeApi = {
  me: () => http.get('/api/resumes/me'),
  meUpload: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return http.post('/api/resumes/me/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  meHistory: () => http.get('/api/resumes/me/history'),
  meHistoryDetail: (id) => http.get(`/api/resumes/me/history/${id}`),
  meAnalyze: () => http.get('/api/resumes/me/analyze'),
  meValidate: () => http.get('/api/resumes/me/validate'),
  meOptimize: () => http.get('/api/resumes/me/optimize'),
  meManualInput: (body) => http.post('/api/resumes/me/manual-input', body),
  meUpdate: (body) => http.put('/api/resumes/me', body),
  upload: (file, studentId) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('studentId', studentId)
    return http.post('/api/resumes/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  parse: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return http.post('/api/resumes/parse', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  fetchFromUrl: (body) => http.post('/api/resumes/fetch-from-url', body),
  manualInput: (body) => http.post('/api/resumes/manual-input', body),
  update: (studentId, body) => http.put(`/api/resumes/${studentId}`, body),
  analyze: (studentId) => http.get(`/api/resumes/${studentId}/analyze`),
  validate: (studentId) => http.get(`/api/resumes/${studentId}/validate`),
  optimize: (studentId) => http.get(`/api/resumes/${studentId}/optimize`),
}
