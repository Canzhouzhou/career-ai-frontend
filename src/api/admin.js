import http from './http'

export const adminApi = {
  users: () => http.get('/api/admin/users'),
  getUser: (id) => http.get(`/api/admin/users/${id}`),
  updateUser: (id, body) => http.put(`/api/admin/users/${id}`, body),
  deleteUser: (id) => http.delete(`/api/admin/users/${id}`),
  search: (keyword) => http.get('/api/admin/users/search', { params: { keyword } }),
  byRole: (role) => http.get(`/api/admin/users/role/${role}`),
  resetPassword: (id) => http.post(`/api/admin/users/${id}/reset-password`),
}
