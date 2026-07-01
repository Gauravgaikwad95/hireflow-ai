import api from './api.js';

export const aiService = {
  screenApplication: (applicationId) => api.post(`/ai/screen/${applicationId}`),
  chat: (applicationId, question) => api.post('/ai/chat', { applicationId, question }),
  generateJD: (title, brief) => api.post('/ai/generate-jd', { title, brief }),
  skillsGap: (applicationId) => api.get(`/ai/skills-gap/${applicationId}`),
};
