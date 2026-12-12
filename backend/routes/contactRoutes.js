import { Router } from 'express';
import {
  createContact,
  deleteContact,
  listContacts,
  updateContact,
} from '../controllers/contactController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole('super_admin'));

router.get('/', listContacts);
router.post('/', createContact);
router.put('/:id', updateContact);
router.delete('/:id', deleteContact);

export default router;
