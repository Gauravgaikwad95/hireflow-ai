import api from './api.js';

export const uploadService = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/upload/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/upload/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append('logo', file);
    return api.post('/upload/logo', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};
