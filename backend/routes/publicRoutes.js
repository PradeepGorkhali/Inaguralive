import { Router } from 'express';
import {
  confirmInauguration,
  downloadIosAppProfile,
  getPresentationEvent,
  getShowcaseEvents,
  igniteOilLamp,
  recordGuestScan,
  registerOrganization,
  submitContactMessage,
} from '../controllers/publicController.js';
import { authRateLimiter, publicInaugurationLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/showcase', getShowcaseEvents);
router.get('/events/:eventCode', getPresentationEvent);
router.post('/events/:eventCode/scan', publicInaugurationLimiter, recordGuestScan);
router.post('/events/:eventCode/ignite-lamp', publicInaugurationLimiter, igniteOilLamp);
router.post('/events/:eventCode/confirm', publicInaugurationLimiter, confirmInauguration);
router.post('/contact', publicInaugurationLimiter, submitContactMessage);
router.post('/register-organization', authRateLimiter, registerOrganization);
router.get('/download-app/ios', downloadIosAppProfile);

export default router;
