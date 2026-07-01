import { Router } from 'express';
import { uploadResume, uploadAvatar, uploadCompanyLogo, upload } from '../controllers/upload.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();
router.post('/resume', authenticate, upload.single('resume'), uploadResume);
router.post('/avatar', authenticate, upload.single('avatar'), uploadAvatar);
router.post('/logo', authenticate, authorize('company_admin'), upload.single('logo'), uploadCompanyLogo);
export default router;
