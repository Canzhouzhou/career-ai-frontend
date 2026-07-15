import http from './http'

export const reportsApi = {
  myCareer: (body) => http.post('/api/reports/me/career', body),
  myMatch: (body) => http.post('/api/reports/me/match', body),
  myAbility: () => http.post('/api/reports/me/ability'),
  myExportPdf: (body) =>
    http.post('/api/reports/me/export/pdf', body, { responseType: 'blob' }),
  myExportWord: (body) =>
    http.post('/api/reports/me/export/word', body, { responseType: 'blob' }),
  myExportExcel: (body) =>
    http.post('/api/reports/me/export/excel', body, { responseType: 'blob' }),
  downloadReport: (reportId) =>
    http.get(`/api/reports/me/download/${reportId}`, { responseType: 'blob' }),
  myHistory: () => http.get('/api/reports/me/history'),
  career: (body) => http.post('/api/reports/career', body),
  match: (body) => http.post('/api/reports/match', body),
  ability: (body) => http.post('/api/reports/ability', body),
  exportPdf: (body) =>
    http.post('/api/reports/export/pdf', body, { responseType: 'blob' }),
  exportWord: (body) =>
    http.post('/api/reports/export/word', body, { responseType: 'blob' }),
  exportExcel: (body) =>
    http.post('/api/reports/export/excel', body, { responseType: 'blob' }),
  history: (studentId) => http.get(`/api/reports/history/${studentId}`),
}
