import apiClient from './client';

export const healthApi = {
  check: () => apiClient.get('/health'),
};

export const categoryApi = {
  getAll: () => apiClient.get('/categories'),
  create: (data) => apiClient.post('/categories', data),
  update: (id, data) => apiClient.put(`/categories/${id}`, data),
  remove: (id) => apiClient.delete(`/categories/${id}`),
};

export const projectApi = {
  getAll: (params = {}) => apiClient.get('/projects', { params }),
  getById: (id) => apiClient.get(`/projects/${id}`),
  create: (formData) =>
    apiClient.post('/projects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    apiClient.put(`/projects/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => apiClient.delete(`/projects/${id}`),
};

export const templateApi = {
  getDefault: () => apiClient.get('/templates/default'),
  updateDefault: (data) => apiClient.put('/templates/default', data),
  resetDefault: () => apiClient.post('/templates/default/reset'),
};

export const portfolioApi = {
  prepareDraft: (categoryId, limit = 5) =>
    apiClient.get(`/portfolios/prepare/${categoryId}`, { params: { limit } }),
  getAll: () => apiClient.get('/portfolios'),
  getById: (id) => apiClient.get(`/portfolios/${id}`),
  getPublic: (shareId) => apiClient.get(`/portfolios/public/${shareId}`),
  create: (data) => apiClient.post('/portfolios', data),
  update: (id, data) => apiClient.put(`/portfolios/${id}`, data),
  remove: (id) => apiClient.delete(`/portfolios/${id}`),
  getPdfUrl: (id) => {
    const base = import.meta.env.VITE_API_URL || '/api';
    return `${base}/portfolios/${id}/pdf`;
  },
};

export const uploadApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiClient.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
