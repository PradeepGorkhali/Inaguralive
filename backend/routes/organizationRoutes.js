import { Router } from 'express';
import {
  approveOrganization,
  createOrgAdminUser,
  createOrganization,
  deleteOrgAdminUser,
  deleteOrganization,
  listOrganizations,
  listOrgUsers,
  rejectOrganization,
  toggleUserStatus,
  updateOrgAdminUser,
  updateOrganization,
} from '../controllers/organizationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', listOrganizations);
router.post('/', requireRole('super_admin'), createOrganization);
router.put('/:id', updateOrganization);
router.delete('/:id', requireRole('super_admin'), deleteOrganization);
router.post('/:id/approve', requireRole('super_admin'), approveOrganization);
router.post('/:id/reject', requireRole('super_admin'), rejectOrganization);

router.get('/users', listOrgUsers);
router.post('/users', requireRole('super_admin'), createOrgAdminUser);
router.put('/users/:id', requireRole('super_admin'), updateOrgAdminUser);
router.delete('/users/:id', requireRole('super_admin'), deleteOrgAdminUser);
router.patch('/users/:id/toggle', requireRole('super_admin'), toggleUserStatus);

export default router;
