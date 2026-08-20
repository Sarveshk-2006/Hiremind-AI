import { Router } from 'express';
import { getMyProfile, updateMyProfile } from '../controllers/candidateProfileController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.use(requireAuth);
router.use(requireRole('candidate'));

router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);

export default router;
