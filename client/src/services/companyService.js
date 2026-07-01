import api from './api.js';

export const companyService = {
  /** Create a new company (recruiter onboarding) */
  createCompany: (data) => api.post('/companies', data),

  /** Fetch a company by ID */
  getCompany: (id) => api.get(`/companies/${id}`),

  /** Update own company profile */
  updateCompany: (data) => api.put('/companies/me', data),

  /** Update Kanban pipeline stage order */
  updatePipelineStages: (stages) =>
    api.patch('/companies/me/pipeline-stages', { stages }),

  /** Invite a team member by email + role */
  inviteMember: (email, role) =>
    api.post('/companies/me/invite', { email, role }),
};
