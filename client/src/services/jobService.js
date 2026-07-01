import api from './api.js';

export const jobService = {
  getJobs: (params) => api.get('/jobs', { params }),
  getJob: (id) => api.get(`/jobs/${id}`),
  getMyJobs: () => api.get('/jobs/mine'),
  createJob: (data) => api.post('/jobs', data),
  updateJob: (id, data) => api.put(`/jobs/${id}`, data),
  updateJobStatus: (id, status) => api.patch(`/jobs/${id}/status`, { status }),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
};
