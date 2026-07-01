import { Router } from 'express';
import {
  getOverview,
  getFunnel,
  getTimeToHireData,
  getSourceBreakdownData,
  getApplicationsOverTimeData,
} from '../controllers/analytics.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { cache } from '../middleware/cacheMiddleware.js';

const router = Router();

router.use(authenticate, authorize('company_admin', 'recruiter', 'super_admin'));

router.get('/overview',      cache(900), getOverview);
router.get('/funnel',        cache(900), getFunnel);
router.get('/time-to-hire',  cache(900), getTimeToHireData);
router.get('/sources',       cache(900), getSourceBreakdownData);
router.get('/over-time',     cache(300), getApplicationsOverTimeData);

export default router;
