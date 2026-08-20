import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { CandidateMatch } from '../models/CandidateMatch';
import { Job } from '../models/Job';
import { MatchingOrchestrator } from '../services/matching/MatchingOrchestrator';
import { logAudit } from '../services/auditService';
import { logger } from '../utils/logger';

// Helper RBAC Job Owner verification
async function verifyJobAccess(req: Request, res: Response, jobId: string): Promise<boolean> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return false;
  }

  // Candidates are explicitly denied access to recruiter ranking data
  if (req.user.role === 'candidate') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Candidate accounts do not have access to recruiter candidate ranking systems.' },
    });
    return false;
  }

  if (req.user.role === 'admin') return true;

  if (mongoose.connection.readyState === 1) {
    try {
      const job = await Job.findById(jobId).select('createdBy hiringManagerId');
      if (job) {
        const isCreator = job.createdBy.toString() === req.user.userId;
        const isHiringManager = job.hiringManagerId?.toString() === req.user.userId;
        if (!isCreator && !isHiringManager) {
          res.status(403).json({
            success: false,
            error: { code: 'FORBIDDEN', message: 'Access denied. You can only view matches for job requisitions you manage.' },
          });
          return false;
        }
      }
    } catch (err) {
      logger.warn(`[JOB ACCESS CHECK FALLBACK] ${(err as Error).message}`);
    }
  }

  return true;
}

// POST /api/jobs/:jobId/matches/analyze
export async function analyzeJobMatches(req: Request, res: Response): Promise<void> {
  const jobId = req.params.jobId as string;
  if (!(await verifyJobAccess(req, res, jobId))) return;

  const forceRecalculate = req.body?.forceRecalculate === true;

  try {
    const result = await MatchingOrchestrator.evaluateJobApplicants(jobId, req.user!.userId, forceRecalculate);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    logger.error(`[ANALYZE MATCHES ERROR] ${(error as Error).message}`);
    res.status(500).json({
      success: false,
      error: { code: 'ANALYSIS_FAILED', message: 'Failed to analyze candidate matches.' },
    });
  }
}

// GET /api/jobs/:jobId/matches
export async function getJobMatches(req: Request, res: Response): Promise<void> {
  const jobId = req.params.jobId as string;
  if (!(await verifyJobAccess(req, res, jobId))) return;

  try {
    const { category, minScore } = req.query;

    let matches: Record<string, unknown>[] = [];
    if (mongoose.connection.readyState === 1) {
      try {
        const query: Record<string, unknown> = { jobId };
        if (category) query.recommendations = category;
        if (minScore) query.overallScore = { $gte: Number(minScore) };

        const dbMatches = await CandidateMatch.find(query)
          .populate('candidateId', 'firstName lastName email avatarUrl')
          .populate('applicationId', 'status appliedAt')
          .sort({ overallScore: -1 });

        matches = dbMatches.map((m) => m.toJSON());
      } catch (err) {
        logger.warn(`[GET MATCHES DB FALLBACK] ${(err as Error).message}`);
      }
    }

    if (matches.length === 0) {
      // Trigger instant evaluation fallback if no matches recorded yet
      const evalResult = await MatchingOrchestrator.evaluateJobApplicants(jobId, req.user!.userId);
      matches = evalResult.matches as Record<string, unknown>[];
    }

    await logAudit({
      actorUserId: req.user!.userId,
      action: 'match_viewed',
      metadata: { jobId, count: matches.length },
    });

    res.status(200).json({
      success: true,
      data: {
        matches,
        count: matches.length,
      },
    });
  } catch (error) {
    logger.error(`[GET MATCHES ERROR] ${(error as Error).message}`);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: 'Failed to fetch candidate matches.' },
    });
  }
}

// GET /api/jobs/:jobId/matches/:candidateId
export async function getCandidateMatch(req: Request, res: Response): Promise<void> {
  const jobId = req.params.jobId as string;
  const candidateId = req.params.candidateId as string;
  if (!(await verifyJobAccess(req, res, jobId))) return;

  try {
    const match = await MatchingOrchestrator.evaluateCandidate(jobId, candidateId, 'app_default', false, req.user!.userId);

    res.status(200).json({
      success: true,
      data: { match },
    });
  } catch (error) {
    logger.error(`[GET CANDIDATE MATCH ERROR] ${(error as Error).message}`);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: 'Failed to fetch candidate match details.' },
    });
  }
}

// POST /api/jobs/:jobId/matches/:candidateId/recalculate
export async function recalculateCandidateMatch(req: Request, res: Response): Promise<void> {
  const jobId = req.params.jobId as string;
  const candidateId = req.params.candidateId as string;
  if (!(await verifyJobAccess(req, res, jobId))) return;

  try {
    const match = await MatchingOrchestrator.evaluateCandidate(jobId, candidateId, 'app_default', true, req.user!.userId);

    res.status(200).json({
      success: true,
      data: { match },
    });
  } catch (error) {
    logger.error(`[RECALCULATE MATCH ERROR] ${(error as Error).message}`);
    res.status(500).json({
      success: false,
      error: { code: 'RECALCULATE_FAILED', message: 'Failed to recalculate candidate match.' },
    });
  }
}

// PATCH /api/jobs/:jobId/matches/:candidateId/notes
export async function updateCandidateMatchNotes(req: Request, res: Response): Promise<void> {
  const jobId = req.params.jobId as string;
  const candidateId = req.params.candidateId as string;
  if (!(await verifyJobAccess(req, res, jobId))) return;

  const { reviewNotes } = req.body;
  if (typeof reviewNotes !== 'string') {
    res.status(400).json({ success: false, error: { code: 'INVALID_NOTES', message: 'Review notes must be a string.' } });
    return;
  }

  try {
    if (mongoose.connection.readyState === 1) {
      await CandidateMatch.findOneAndUpdate({ jobId, candidateId }, { $set: { reviewNotes } });
    }

    res.status(200).json({
      success: true,
      data: { message: 'Review notes saved successfully.' },
    });
  } catch (error) {
    logger.error(`[UPDATE NOTES ERROR] ${(error as Error).message}`);
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_FAILED', message: 'Failed to update review notes.' },
    });
  }
}
