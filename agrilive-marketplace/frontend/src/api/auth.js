import api from './axios';

export const authApi = {
  register:      (data) => api.post('/auth/register', data),
  login:         (data) => api.post('/auth/login', data),
  refresh:       (data) => api.post('/auth/refresh', data),
  logout:        (data) => api.post('/auth/logout', data),
  sendOtp:       (data) => api.post('/auth/otp/send', data),
  verifyEmail:   (data) => api.post('/auth/otp/verify', data),
  forgotPassword:(data) => api.post('/auth/password/forgot', data),
  resetPassword: (data) => api.post('/auth/password/reset', data),
};
