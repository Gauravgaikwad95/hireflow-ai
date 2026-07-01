export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'HireFlow';

export const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship'];
export const JOB_MODES = ['onsite', 'remote', 'hybrid'];
export const JOB_STATUSES = ['draft', 'active', 'paused', 'closed'];

export const PIPELINE_STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired'];

export const STAGE_COLORS = {
  Applied: 'bg-gray-100 text-gray-700',
  Screening: 'bg-blue-100 text-blue-700',
  Shortlisted: 'bg-purple-100 text-purple-700',
  Interview: 'bg-yellow-100 text-yellow-700',
  Offer: 'bg-orange-100 text-orange-700',
  Hired: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
};

export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  COMPANY_ADMIN: 'company_admin',
  RECRUITER: 'recruiter',
  INTERVIEWER: 'interviewer',
  APPLICANT: 'applicant',
};

export const RECRUITER_ROLES = ['super_admin', 'company_admin', 'recruiter', 'interviewer'];
