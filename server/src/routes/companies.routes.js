import { Router } from 'express';
import { createCompany, getCompany, updateCompany, updatePipelineStages, inviteMember } from '../controllers/companies.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.post('/', authenticate, createCompany);
router.get('/:id', authenticate, getCompany);
router.put('/me', authenticate, authorize('company_admin'), updateCompany);
router.patch('/me/pipeline-stages', authenticate, authorize('company_admin'), updatePipelineStages);
router.post('/me/invite', authenticate, authorize('company_admin'), inviteMember);
export default router;
