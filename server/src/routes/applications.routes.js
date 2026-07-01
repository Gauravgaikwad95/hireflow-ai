import { Router } from 'express';
import { submitApplication, getApplicationById, getJobApplications, moveApplicationStage, addNote, scheduleInterview, getMyApplications } from '../controllers/applications.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.post('/', authenticate, authorize('applicant'), submitApplication);
router.get('/my', authenticate, authorize('applicant'), getMyApplications);
router.get('/job/:jobId', authenticate, authorize('company_admin', 'recruiter', 'interviewer'), getJobApplications);
router.get('/:id', authenticate, getApplicationById);
router.patch('/:id/stage', authenticate, authorize('company_admin', 'recruiter'), moveApplicationStage);
router.post('/:id/notes', authenticate, authorize('company_admin', 'recruiter', 'interviewer'), addNote);
router.post('/:id/schedule', authenticate, authorize('company_admin', 'recruiter'), scheduleInterview);
export default router;
