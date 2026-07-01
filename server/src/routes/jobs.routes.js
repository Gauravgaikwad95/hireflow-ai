import { Router } from 'express';
import { getJobs, getJobById, createJob, updateJob, deleteJob, updateJobStatus, getCompanyJobs } from '../controllers/jobs.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { cache } from '../middleware/cacheMiddleware.js';

const router = Router();
router.get('/', cache(300), getJobs);
router.get('/mine', authenticate, authorize('company_admin', 'recruiter'), getCompanyJobs);
router.get('/:id', getJobById);
router.post('/', authenticate, authorize('company_admin', 'recruiter'), createJob);
router.put('/:id', authenticate, authorize('company_admin', 'recruiter'), updateJob);
router.patch('/:id/status', authenticate, authorize('company_admin', 'recruiter'), updateJobStatus);
router.delete('/:id', authenticate, authorize('company_admin'), deleteJob);
export default router;
