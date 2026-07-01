import { ApiError } from '../utils/ApiError.js';

const roleHierarchy = {
  super_admin: 5,
  company_admin: 4,
  recruiter: 3,
  interviewer: 2,
  applicant: 1,
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Unauthorized'));
    const flatRoles = roles.flat();
    if (!flatRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }
    next();
  };
};

export const authorizeMinRole = (minRole) => {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Unauthorized'));
    if (roleHierarchy[req.user.role] < roleHierarchy[minRole]) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }
    next();
  };
};

export const requireSameCompany = (req, res, next) => {
  if (req.user.role === 'super_admin') return next();
  if (req.user.role === 'applicant') return next();
  if (req.user.companyId?.toString() !== req.params.companyId) {
    return next(new ApiError(403, 'Access denied to this company'));
  }
  next();
};
