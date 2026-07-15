import http from './http'

export const aiApi = {
  chat: (body) => http.post('/api/ai/chat', body),
  status: () => http.get('/api/ai/status'),
  parseResume: (body) => http.post('/api/ai/parse-resume', body),
  generateJobProfile: (body) => http.post('/api/ai/generate-job-profile', body),
  matchAnalysis: (body) => http.post('/api/ai/match-analysis', body),
  generateCareerPlan: (body) => http.post('/api/ai/generate-career-plan', body),
  batchParse: (requests) => http.post('/api/ai/batch-parse-resume', requests),
  test: () => http.get('/api/ai/test'),
  testAll: () => http.get('/api/ai/test-all'),
}
