import http from './http'

export const matchingApi = {
  myAnalyze: (jobId) => http.get('/api/matching/me/analyze', { params: { jobId } }),
  myAnalyzeEnhanced: (jobId) => http.get('/api/matching/me/analyze-enhanced', { params: { jobId } }),
  myAnalyzeByProfile: (jobId, profileOrResumeText) => {
    const body = typeof profileOrResumeText === 'string'
      ? { jobId, resumeText: profileOrResumeText }
      : { jobId, profile: profileOrResumeText }
    return http.post('/api/matching/me/analyze-by-profile', body)
  },
  myAnalyzeByProfileEnhanced: (jobId, profileOrResumeText) => {
    const body = typeof profileOrResumeText === 'string'
      ? { jobId, resumeText: profileOrResumeText }
      : { jobId, profile: profileOrResumeText }
    return http.post('/api/matching/me/analyze-by-profile-enhanced', body)
  },
  myRecommend: (limit = 10) =>
    http.get('/api/matching/me/recommend', { params: { limit } }),
  myRecommendByProfile: (limit = 10, profileOrResumeText) => {
    const body = typeof profileOrResumeText === 'string'
      ? { limit, resumeText: profileOrResumeText }
      : { limit, profile: profileOrResumeText }
    return http.post('/api/matching/me/recommend-by-profile', body)
  },
  analyze: (studentId, jobId) =>
    http.get('/api/matching/analyze', { params: { studentId, jobId } }),
  analyzeEnhanced: (studentId, jobId) =>
    http.get('/api/matching/analyze-enhanced', { params: { studentId, jobId } }),
  recommend: (studentId, limit = 10) =>
    http.get(`/api/matching/recommend/${studentId}`, { params: { limit } }),
  batchAnalyze: (body) => http.post('/api/matching/batch-analyze', body),
}
