import api from './axios';

export const inquiriesApi = {
  create:            (data) => api.post('/inquiries', data),
  getById:           (id) => api.get(`/inquiries/${id}`),
  respond:           (id, data) => api.post(`/inquiries/${id}/respond`, data),
  acceptCounter:     (id) => api.post(`/inquiries/${id}/accept-counter`),
  getBuyerInquiries: (params) => api.get('/inquiries/my/buyer', { params }),
  getFarmerInquiries:(params) => api.get('/inquiries/my/farmer', { params }),
};
