import { Router } from 'express';
import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  publishJob,
  pauseJob,
  closeJob,
} from '../controllers/jobController';
import { applyToJob, getJobApplications } from '../controllers/applicationController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Optional auth helper middleware to attach req.user if token is present
import { verifyAccessToken } from '../services/tokenService';
import { User } from '../models/User';

router.use(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  let token: string | undefined;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId).select('isActive role email');
      if (user && user.isActive) {
        req.user = {
          userId: user._id.toString(),
          email: user.email,
          role: user.role,
        };
      }
    } catch {
      // Ignore token verification errors for public route inspection
    }
  }
  next();
});

// Job discovery endpoints
router.get('/', getJobs);
router.get('/:id', getJobById);

// Recruiter Job management
router.post('/', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), createJob);
router.patch('/:id', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), updateJob);
router.delete('/:id', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), deleteJob);
router.post('/:id/publish', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), publishJob);
router.post('/:id/pause', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), pauseJob);
router.post('/:id/close', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), closeJob);

// Candidate application submission
router.post('/:jobId/apply', requireAuth, requireRole('candidate'), applyToJob);

// Recruiter application listing for a job
router.get('/:jobId/applications', requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'), getJobApplications);

export default router;
