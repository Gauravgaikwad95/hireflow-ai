import api from './api.js';

export const analyticsService = {
  getOverview:           (period) => api.get('/analytics/overview',   { params: { period } }),
  getFunnel:             (period) => api.get('/analytics/funnel',     { params: { period } }),
  getTimeToHire:         ()       => api.get('/analytics/time-to-hire'),
  getSourceBreakdown:    (period) => api.get('/analytics/sources',    { params: { period } }),
  getApplicationsOverTime: (days) => api.get('/analytics/over-time',  { params: { days } }),
};
