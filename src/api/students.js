import http from './http'

export const studentsApi = {
  list: () => http.get('/api/students'),
  get: (studentId) => http.get(`/api/students/${studentId}`),
  create: (body) => http.post('/api/students', body),
  update: (studentId, body) => http.put(`/api/students/${studentId}`, body),
  remove: (studentId) => http.delete(`/api/students/${studentId}`),
  ability: (studentId) => http.get(`/api/students/${studentId}/ability`),
  completeness: (studentId) => http.get(`/api/students/${studentId}/completeness`),
  competitiveness: (studentId) => http.get(`/api/students/${studentId}/competitiveness`),
  improvement: (studentId, targetJobId) =>
    http.get(`/api/students/${studentId}/improvement`, { params: { targetJobId } }),
}
