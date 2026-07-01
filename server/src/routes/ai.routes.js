import { Router } from 'express';
import { triggerScreening, aiChat, generateJD, skillsGapAnalysis } from '../controllers/ai.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();
router.use(authenticate, aiRateLimiter);
router.post('/screen/:applicationId', authorize('company_admin', 'recruiter'), triggerScreening);
router.post('/chat', authorize('company_admin', 'recruiter'), aiChat);
router.post('/generate-jd', authorize('company_admin', 'recruiter'), generateJD);
router.get('/skills-gap/:applicationId', authorize('company_admin', 'recruiter'), skillsGapAnalysis);
export default router;
