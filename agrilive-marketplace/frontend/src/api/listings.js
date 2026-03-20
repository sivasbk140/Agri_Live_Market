import api from './axios';

export const listingsApi = {
  search:      (params) => api.get('/listings', { params }),
  getById:     (id) => api.get(`/listings/${id}`),
  getMyListings:(params) => api.get('/listings/my', { params }),
  create:      (data) => api.post('/listings', data),
  update:      (id, data) => api.put(`/listings/${id}`, data),
  markSold:    (id) => api.patch(`/listings/${id}/sold`),
  delete:      (id) => api.delete(`/listings/${id}`),
  uploadImage: (id, formData) => api.post(`/files/listings/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  removeImage: (listingId, imageId) => api.delete(`/listings/${listingId}/images/${imageId}`),
};
