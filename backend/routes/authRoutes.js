import { Router } from 'express';
import {
  bootstrapSuperAdmin,
  getBootstrapStatus,
  getCurrentUser,
  loginWithCredentials,
  loginWithFirebase,
  logout,
  updateProfile,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/bootstrap-status', getBootstrapStatus);
router.post('/bootstrap', authRateLimiter, bootstrapSuperAdmin);
router.post('/login', authRateLimiter, loginWithCredentials);
router.post('/firebase', authRateLimiter, loginWithFirebase);
router.post('/logout', logout);
router.get('/me', requireAuth, getCurrentUser);
router.put('/profile', requireAuth, updateProfile);

export default router;
