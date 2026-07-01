import api from './api.js';

export const applicationService = {
  submit: (data) => api.post('/applications', data),
  getMyApplications: () => api.get('/applications/my'),
  getApplication: (id) => api.get(`/applications/${id}`),
  getJobApplications: (jobId, params) => api.get(`/applications/job/${jobId}`, { params }),
  moveStage: (id, stage, status) => api.patch(`/applications/${id}/stage`, { stage, status }),
  addNote: (id, content) => api.post(`/applications/${id}/notes`, { content }),
  scheduleInterview: (id, data) => api.post(`/applications/${id}/schedule`, data),
};
