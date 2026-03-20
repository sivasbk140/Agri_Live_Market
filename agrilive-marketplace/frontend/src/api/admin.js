import api from './axios';

export const adminApi = {
  getDashboard:    () => api.get('/admin/dashboard'),
  getUsers:        (params) => api.get('/admin/users', { params }),
  toggleUser:      (id) => api.patch(`/admin/users/${id}/toggle-active`),
  promoteAdmin:    (id) => api.patch(`/admin/users/${id}/promote-admin`),
  getPendingListings:(params) => api.get('/admin/listings/pending', { params }),
  approveListing:  (id) => api.patch(`/admin/listings/${id}/approve`),
  rejectListing:   (id, reason) => api.patch(`/admin/listings/${id}/reject`, { reason }),
  getCategories:   () => api.get('/categories'),
  createCategory:  (data) => api.post('/categories', data),
  updateCategory:  (id, data) => api.put(`/categories/${id}`, data),
  toggleCategory:  (id) => api.patch(`/categories/${id}/toggle`),
};
