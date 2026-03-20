import api from './axios';

export const notificationsApi = {
  getAll:       (params) => api.get('/notifications', { params }),
  getUnreadCount:() => api.get('/notifications/unread-count'),
  markAllRead:  () => api.patch('/notifications/read-all'),
  markRead:     (id) => api.patch(`/notifications/${id}/read`),
};
