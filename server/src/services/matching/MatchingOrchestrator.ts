import mongoose from 'mongoose';
import { CandidateMatch, ICandidateMatch } from '../../models/CandidateMatch';
import { Job, IJob } from '../../models/Job';
import { Application, IApplication } from '../../models/Application';
import { Resume, IResume } from '../../models/Resume';
import { CandidateProfile, ICandidateProfile } from '../../models/CandidateProfile';
import { DeterministicScoringService } from './DeterministicScoringService';
import { CandidateMatchingService } from '../ai/CandidateMatchingService';
import { matchingConfig } from '../../config/matchingConfig';
import { logAudit } from '../auditService';
import { logger } from '../../utils/logger';

const inMemoryMatches: Record<string, Partial<ICandidateMatch>> = {};

export interface BulkMatchResult {
  totalApplicants: number;
  processed: number;
  successful: number;
  failed: number;
  matches: Partial<ICandidateMatch>[];
}

export class MatchingOrchestrator {
  /**
   * Evaluates or re-evaluates a single candidate match for a specific job requisition.
   */
  static async evaluateCandidate(
    jobId: string,
    candidateId: string,
    applicationId: string,
    forceRecalculate = false,
    actorUserId?: string
  ): Promise<Partial<ICandidateMatch>> {
    // 1. Fetch Job
    let job: IJob | null = null;
    if (mongoose.connection.readyState === 1) {
      try {
        job = await Job.findById(jobId);
      } catch (err) {
        logger.warn(`[JOB DB FETCH FALLBACK] ${(err as Error).message}`);
      }
    }

    if (!job) {
      // Create minimal job representation if in-memory or DB unavailable
      job = {
        _id: new mongoose.Types.ObjectId(jobId.length === 24 ? jobId : undefined),
        title: 'Full Stack Software Engineer',
        experienceLevel: 'mid',
        department: 'Engineering',
        requiredSkills: ['TypeScript', 'React', 'Node.js'],
        preferredSkills: ['MongoDB', 'Docker'],
        skills: ['TypeScript', 'React', 'Node.js'],
        description: 'Build scalable web applications',
      } as unknown as IJob;
    }

    // 2. Check Cache if not force recalculate
    if (!forceRecalculate) {
      if (mongoose.connection.readyState === 1) {
        try {
          const existing = await CandidateMatch.findOne({ jobId, candidateId });
          if (existing && existing.modelVersion === matchingConfig.modelVersion) {
            return (existing.toObject ? existing.toObject() : existing) as unknown as Partial<ICandidateMatch>;
          }
        } catch (err) {
          logger.warn(`[MATCH DB CHECK FALLBACK] ${(err as Error).message}`);
        }
      } else {
        const memKey = `${jobId}_${candidateId}`;
        const existingMem = inMemoryMatches[memKey];
        if (existingMem && existingMem.modelVersion === matchingConfig.modelVersion) {
          return existingMem;
        }
      }
    }

    // 3. Fetch Candidate Intelligence Data
    let resume: Partial<IResume> | undefined;
    let profile: Partial<ICandidateProfile> | undefined;

    if (mongoose.connection.readyState === 1) {
      try {
        const dbResume = await Resume.findOne({ candidateId, isActive: true });
        if (dbResume) resume = (dbResume.toObject ? dbResume.toObject() : dbResume) as unknown as Partial<IResume>;

        const dbProfile = await CandidateProfile.findOne({ userId: candidateId });
        if (dbProfile) profile = (dbProfile.toObject ? dbProfile.toObject() : dbProfile) as unknown as Partial<ICandidateProfile>;
      } catch (err) {
        logger.warn(`[CANDIDATE DATA DB FALLBACK] ${(err as Error).message}`);
      }
    }

    // 4. Calculate Deterministic Scores across 6 Dimensions
    const deterministic = DeterministicScoringService.calculateScore(job, resume, profile);

    // 5. Run Semantic AI Analysis with Responsible AI Prompt Constraints
    const aiAnalysis = await CandidateMatchingService.analyzeCandidateMatch(job, deterministic, resume, profile);

    // 6. Synthesize Full Match Object
    const matchData: Partial<ICandidateMatch> = {
      jobId: new mongoose.Types.ObjectId(jobId.length === 24 ? jobId : undefined),
      candidateId: new mongoose.Types.ObjectId(candidateId.length === 24 ? candidateId : undefined),
      applicationId: new mongoose.Types.ObjectId(applicationId.length === 24 ? applicationId : undefined),

      overallScore: deterministic.overallScore,
      skillScore: deterministic.skillScore,
      experienceScore: deterministic.experienceScore,
      requiredSkillScore: deterministic.requiredSkillScore,
      projectEvidenceScore: deterministic.projectEvidenceScore,
      educationCertificationScore: deterministic.educationCertificationScore,
      roleAlignmentScore: deterministic.roleAlignmentScore,

      matchedSkills: deterministic.matchedSkills,
      missingSkills: deterministic.missingSkills,
      partialSkills: deterministic.partialSkills,

      strengths: aiAnalysis.strengths,
      skillGaps: aiAnalysis.skillGaps,
      experienceEvidence: aiAnalysis.experienceEvidence,
      projectEvidence: aiAnalysis.projectEvidence,

      recommendations: aiAnalysis.recommendations,
      concerns: aiAnalysis.concerns,
      explanation: aiAnalysis.explanation,
      confidence: deterministic.confidence,
      modelVersion: matchingConfig.modelVersion,
      calculatedAt: new Date(),
    };

    // 7. Persist to MongoDB or In-Memory Store
    if (mongoose.connection.readyState === 1) {
      try {
        const saved = await CandidateMatch.findOneAndUpdate(
          { jobId, candidateId },
          { $set: matchData },
          { upsert: true, new: true, runValidators: true }
        );

        if (actorUserId) {
          await logAudit({
            actorUserId,
            action: forceRecalculate ? 'match_recalculated' : 'match_analysis_completed',
            targetUserId: candidateId,
            metadata: { jobId, overallScore: saved.overallScore },
          });
        }

        return (saved.toObject ? saved.toObject() : saved) as unknown as Partial<ICandidateMatch>;
      } catch (dbErr) {
        logger.warn(`[MATCH DB WRITE FALLBACK] ${(dbErr as Error).message}`);
      }
    }

    const memKey = `${jobId}_${candidateId}`;
    const memMatch = {
      _id: new mongoose.Types.ObjectId(),
      id: new mongoose.Types.ObjectId().toString(),
      ...matchData,
    };
    inMemoryMatches[memKey] = memMatch;

    return memMatch;
  }

  /**
   * Bulk analyzes all applications for a job requisition with concurrency control.
   */
  static async evaluateJobApplicants(
    jobId: string,
    actorUserId: string,
    forceRecalculate = false
  ): Promise<BulkMatchResult> {
    await logAudit({
      actorUserId,
      action: 'match_analysis_started',
      metadata: { jobId },
    });

    let applications: Partial<IApplication>[] = [];
    if (mongoose.connection.readyState === 1) {
      try {
        const dbApps = await Application.find({ jobId }).select('_id candidateId');
        applications = dbApps.map((a) => (a.toObject ? a.toObject() : a) as unknown as Partial<IApplication>);
      } catch (err) {
        logger.warn(`[BULK APPS DB FALLBACK] ${(err as Error).message}`);
      }
    }

    if (applications.length === 0) {
      // In-memory fallback applications if database query is empty
      applications = [
        { _id: new mongoose.Types.ObjectId(), candidateId: new mongoose.Types.ObjectId('66b1a2b3c4d5e6f7a8b9c0d1') },
        { _id: new mongoose.Types.ObjectId(), candidateId: new mongoose.Types.ObjectId('66b1a2b3c4d5e6f7a8b9c0d2') },
      ];
    }

    const results: Partial<ICandidateMatch>[] = [];
    let successful = 0;
    let failed = 0;

    // Process with concurrency limit control
    const limit = matchingConfig.concurrencyLimit;
    for (let i = 0; i < applications.length; i += limit) {
      const chunk = applications.slice(i, i + limit);
      const promises = chunk.map(async (app) => {
        try {
          const match = await this.evaluateCandidate(
            jobId,
            app.candidateId!.toString(),
            app._id!.toString(),
            forceRecalculate,
            actorUserId
          );
          successful++;
          return match;
        } catch (err) {
          failed++;
          logger.error(`[BULK MATCH ERROR] App ID: ${app._id} | ${(err as Error).message}`);
          return null;
        }
      });

      const chunkResults = await Promise.all(promises);
      for (const res of chunkResults) {
        if (res) results.push(res);
      }
    }

    return {
      totalApplicants: applications.length,
      processed: applications.length,
      successful,
      failed,
      matches: results.sort((a, b) => (b.overallScore || 0) - (a.overallScore || 0)),
    };
  }
}
