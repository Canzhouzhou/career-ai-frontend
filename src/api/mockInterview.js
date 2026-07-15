import http from './http'

export const mockInterviewApi = {
  start: () => http.post('/api/mock-interview/sessions'),
  reply: (sessionId, content) =>
    http.post(`/api/mock-interview/sessions/${sessionId}/reply`, { content }),
  finish: (sessionId) => http.post(`/api/mock-interview/sessions/${sessionId}/finish`),
  listSessions: () => http.get('/api/mock-interview/sessions'),
  getSession: (id) => http.get(`/api/mock-interview/sessions/${id}`),
}
