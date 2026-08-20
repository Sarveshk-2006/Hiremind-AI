import { Router } from 'express';
import {
  getMyApplications,
  getApplicationById,
  getApplicationWorkspace,
  withdrawApplication,
  updateApplicationStatus,
  updateApplicationNotes,
} from '../controllers/applicationController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.use(requireAuth);

router.get('/me', requireRole('candidate'), getMyApplications);
router.get('/:id/workspace', getApplicationWorkspace);
router.get('/:id', getApplicationById);
router.post('/:id/withdraw', requireRole('candidate'), withdrawApplication);
router.patch('/:id/status', requireRole('recruiter', 'hiring_manager', 'admin'), updateApplicationStatus);
router.patch('/:id/notes', requireRole('recruiter', 'hiring_manager', 'admin'), updateApplicationNotes);

export default router;
