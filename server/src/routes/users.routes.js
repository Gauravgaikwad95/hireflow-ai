import { Router } from 'express';
import {
  getProfile, updateProfile, updateAvatar,
  changePassword, getCompanyUsers, removeUser,
} from '../controllers/users.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/avatar', updateAvatar);
router.patch('/password', changePassword);

// Admin-only
router.get('/company', authorize('company_admin', 'super_admin'), getCompanyUsers);
router.delete('/:id', authorize('company_admin', 'super_admin'), removeUser);

export default router;
