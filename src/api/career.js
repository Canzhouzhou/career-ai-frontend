import http from './http'

export const careerApi = {
  myPath: () => http.get('/api/career/me/path'),
  myGrowthPlan: (body) => http.post('/api/career/me/growth-plan', body),
  myAdjust: (body) => http.post('/api/career/me/adjust', body),
  myGoals: () => http.get('/api/career/me/goals'),
  myBottleneck: () => http.get('/api/career/me/bottleneck'),
  myProgress: () => http.get('/api/career/me/progress'),
  path: (studentId) => http.get(`/api/career/path/${studentId}`),
  growthPlan: (body) => http.post('/api/career/growth-plan', body),
  adjust: (body) => http.post('/api/career/adjust', body),
  goals: (studentId) => http.get(`/api/career/goals/${studentId}`),
  bottleneck: (studentId) => http.get(`/api/career/bottleneck/${studentId}`),
  progress: (studentId) => http.get(`/api/career/progress/${studentId}`),
}
