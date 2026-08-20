import { Router } from 'express';
import { listUsers, updateUserRole, updateUserStatus } from '../controllers/adminController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Protect all admin endpoints with requireAuth + requireRole('admin')
router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/users', listUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', updateUserStatus);

export default router;
