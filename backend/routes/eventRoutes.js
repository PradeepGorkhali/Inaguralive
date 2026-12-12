import { Router } from 'express';
import {
  cancelCeremony,
  createEvent,
  deleteEvent,
  getEventById,
  getEventQrAssets,
  listEvents,
  manualTrigger,
  previewTrigger,
  regenerateQr,
  resetPresentation,
  toggleQrAccess,
  updateEvent,
} from '../controllers/eventController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listEvents);
router.post('/', createEvent);
router.get('/:id', getEventById);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);

router.get('/:id/qr-assets', getEventQrAssets);
router.post('/:id/regenerate-qr', regenerateQr);
router.patch('/:id/toggle-qr', toggleQrAccess);

router.post('/:id/preview-trigger', previewTrigger);
router.post('/:id/manual-trigger', manualTrigger);
router.post('/:id/reset', resetPresentation);
router.post('/:id/cancel', cancelCeremony);

export default router;
