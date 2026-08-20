import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware';
import {
  uploadMiddleware,
  uploadResume,
  processResume,
  getMyResumes,
  getResumeById,
  setActiveResume,
  deleteResume,
} from '../controllers/resumeController';

const router = Router();

// Upload resume document (Candidate only)
router.post('/upload', requireAuth, requireRole('candidate'), uploadMiddleware, uploadResume);

// Fetch my resumes list (Candidate only)
router.get('/me', requireAuth, requireRole('candidate'), getMyResumes);

// Fetch single resume details (Owner, authorized recruiter, or admin)
router.get('/:id', requireAuth, getResumeById);

// Trigger text extraction & AI processing (Owner candidate or admin)
router.post('/:id/process', requireAuth, processResume);

// Set resume version as active (Candidate only)
router.patch('/:id/active', requireAuth, requireRole('candidate'), setActiveResume);

// Delete resume document (Owner candidate or admin)
router.delete('/:id', requireAuth, deleteResume);

export default router;
