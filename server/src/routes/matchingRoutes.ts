import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/authMiddleware';
import {
  analyzeJobMatches,
  getJobMatches,
  getCandidateMatch,
  recalculateCandidateMatch,
  updateCandidateMatchNotes,
} from '../controllers/matchingController';

const router = Router({ mergeParams: true });

// All matching endpoints require authentication and recruiter/hiring manager/admin roles
router.use(requireAuth, requireRole('recruiter', 'hiring_manager', 'admin'));

// POST /api/jobs/:jobId/matches/analyze
router.post('/analyze', analyzeJobMatches);

// GET /api/jobs/:jobId/matches
router.get('/', getJobMatches);

// GET /api/jobs/:jobId/matches/:candidateId
router.get('/:candidateId', getCandidateMatch);

// POST /api/jobs/:jobId/matches/:candidateId/recalculate
router.post('/:candidateId/recalculate', recalculateCandidateMatch);

// PATCH /api/jobs/:jobId/matches/:candidateId/notes
router.patch('/:candidateId/notes', updateCandidateMatchNotes);

export default router;
