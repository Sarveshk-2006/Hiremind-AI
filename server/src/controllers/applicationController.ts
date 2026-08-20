import { Request, Response } from 'express';
import { Application, ApplicationStatus, IApplication } from '../models/Application';
import { Job, IJob } from '../models/Job';
import { CandidateProfile } from '../models/CandidateProfile';
import { Resume } from '../models/Resume';
import { CandidateMatch } from '../models/CandidateMatch';
import { AuditLog } from '../models/AuditLog';
import { transitionApplicationStatus } from '../services/applicationService';
import { logAudit } from '../services/auditService';
import mongoose from 'mongoose';

// POST /api/jobs/:jobId/apply
export async function applyToJob(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: { code: 'DATABASE_OFFLINE', message: 'Database connection is temporarily reconnecting to MongoDB Atlas. Please retry.' },
    });
    return;
  }

  const jobId = req.params.jobId as string;
  const { coverLetter, resumeUrl, resumeFileName } = req.body;
  const candidateId = new mongoose.Types.ObjectId(req.user!.userId);

  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Job ID format' },
    });
    return;
  }

  const job = await Job.findById(jobId);
  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  // Application Rule: Candidate cannot apply to unpublished, paused, closed, or expired jobs
  if (job.status !== 'published') {
    res.status(400).json({
      success: false,
      error: {
        code: 'JOB_NOT_ACCEPTING_APPLICATIONS',
        message: `Cannot apply to job with status '${job.status}'. Applications are closed.`,
      },
    });
    return;
  }

  if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
    res.status(400).json({
      success: false,
      error: {
        code: 'APPLICATION_DEADLINE_PASSED',
        message: 'The application deadline for this job posting has expired.',
      },
    });
    return;
  }

  // Application Rule: Prevent duplicate active applications
  const existingActiveApp = await Application.findOne({
    jobId: job._id,
    candidateId,
    status: { $ne: 'withdrawn' },
  });

  if (existingActiveApp) {
    res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_APPLICATION',
        message: 'You have already submitted an active application for this job posting.',
      },
    });
    return;
  }

  const newApp = await Application.create({
    jobId: job._id,
    candidateId,
    status: 'applied',
    coverLetter: coverLetter || '',
    resumeUrl: resumeUrl || '',
    resumeFileName: resumeFileName || '',
    appliedAt: new Date(),
    lastStatusChangedAt: new Date(),
  });

  await logAudit({
    actorUserId: candidateId,
    action: 'application_created',
    targetUserId: candidateId,
    metadata: { applicationId: newApp._id.toString(), jobId: job._id.toString(), title: job.title },
    ipAddress: req.ip || '',
  });

  res.status(201).json({
    success: true,
    data: {
      application: newApp.toJSON(),
    },
  });
}

// GET /api/applications/me
export async function getMyApplications(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(200).json({
      success: true,
      data: { applications: [] },
    });
    return;
  }

  const candidateId = new mongoose.Types.ObjectId(req.user!.userId);

  const applications = await Application.find({ candidateId })
    .sort({ createdAt: -1 })
    .populate('jobId', 'title department location employmentType workplaceType experienceLevel status');

  res.status(200).json({
    success: true,
    data: {
      applications: applications.map((app) => app.toJSON()),
    },
  });
}

// GET /api/applications/:id
export async function getApplicationById(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Application ID format' },
    });
    return;
  }

  const application = await Application.findById(id)
    .populate('jobId')
    .populate('candidateId', 'firstName lastName email avatarUrl phone');

  if (!application) {
    res.status(404).json({
      success: false,
      error: { code: 'APPLICATION_NOT_FOUND', message: 'Application record not found' },
    });
    return;
  }

  const userId = req.user!.userId;
  const userRole = req.user!.role;

  const isCandidateOwner = application.candidateId._id.toString() === userId;
  const job = application.jobId as unknown as IJob;
  const isRecruiterOwner = job.createdBy.toString() === userId || userRole === 'admin';

  if (!isCandidateOwner && !isRecruiterOwner) {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized to view this application' },
    });
    return;
  }

  const candidateProfile = await CandidateProfile.findOne({ userId: application.candidateId._id });

  res.status(200).json({
    success: true,
    data: {
      application: application.toJSON(),
      candidateProfile: candidateProfile ? candidateProfile.toJSON() : null,
    },
  });
}

// GET /api/applications/:id/workspace
export async function getApplicationWorkspace(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: { code: 'DATABASE_OFFLINE', message: 'Database connection is temporarily reconnecting to MongoDB Atlas. Please retry.' },
    });
    return;
  }

  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Application ID format' },
    });
    return;
  }

  const application = await Application.findById(id)
    .populate('jobId')
    .populate('candidateId', 'firstName lastName email avatarUrl phone');

  if (!application) {
    res.status(404).json({
      success: false,
      error: { code: 'APPLICATION_NOT_FOUND', message: 'Application record not found' },
    });
    return;
  }

  const candObj = application.candidateId as unknown as { _id: mongoose.Types.ObjectId; firstName: string; lastName: string; email: string; avatarUrl?: string; phone?: string };
  const candUserId = candObj._id;
  const jobObj = application.jobId as unknown as IJob;

  const userId = req.user!.userId;
  const userRole = req.user!.role;

  const isCandidateOwner = candUserId.toString() === userId;
  const isAuthorizedRecruiter = jobObj.createdBy.toString() === userId || ['admin', 'recruiter', 'hiring_manager', 'interviewer'].includes(userRole);

  if (!isCandidateOwner && !isAuthorizedRecruiter) {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Access denied' },
    });
    return;
  }

  // 1. Profile
  const profile = await CandidateProfile.findOne({ userId: candUserId });

  // 2. Active Resume
  const resume = (await Resume.findOne({ candidateId: candUserId, isActive: true })) || (await Resume.findOne({ candidateId: candUserId }).sort({ createdAt: -1 }));

  // 3. Match
  const match = await CandidateMatch.findOne({ jobId: jobObj._id, candidateId: candUserId });

  // 4. Audit History
  const auditLogs = await AuditLog.find({ 'metadata.applicationId': application._id.toString() }).sort({ createdAt: -1 });

  // 5. Screening Brief
  const screeningBrief = generateScreeningBrief(jobObj, application, resume, match);

  res.status(200).json({
    success: true,
    data: {
      application: application.toJSON(),
      job: jobObj.toJSON ? jobObj.toJSON() : jobObj,
      candidate: candObj,
      candidateProfile: profile ? profile.toJSON() : null,
      resume: resume ? resume.toJSON() : null,
      match: match ? match.toJSON() : null,
      screeningBrief,
      auditLogs: auditLogs.map((l) => l.toJSON()),
    },
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateScreeningBrief(
  job: IJob,
  application: IApplication,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  resumeDoc: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  matchDoc: any
) {
  const matchObj = matchDoc ? (typeof matchDoc.toJSON === 'function' ? matchDoc.toJSON() : matchDoc) : null;
  const resumeObj = resumeDoc ? (typeof resumeDoc.toJSON === 'function' ? resumeDoc.toJSON() : resumeDoc) : null;

  const matchScore = matchObj ? matchObj.overallScore : 75;
  const rec = matchObj ? matchObj.recommendations : 'Needs Review';
  const confidence = matchObj ? (matchObj.confidence >= 0.8 ? 'high' : 'medium') : 'medium';

  const matchedSkills = matchObj && Array.isArray(matchObj.matchedSkills)
    ? matchObj.matchedSkills.map((m: { skill?: string; normalizedSkill?: string }) => String(m.skill || m.normalizedSkill || ''))
    : (job.requiredSkills || []).slice(0, 3);

  const missingSkills = matchObj && Array.isArray(matchObj.missingSkills)
    ? matchObj.missingSkills.map((m: { skill?: string; normalizedSkill?: string }) => String(m.skill || m.normalizedSkill || ''))
    : [];

  const partialSkills = matchObj && Array.isArray(matchObj.partialSkills)
    ? matchObj.partialSkills.map((m: { skill?: string; normalizedSkill?: string }) => String(m.skill || m.normalizedSkill || ''))
    : [];

  const evidenceLines: string[] = [];
  if (resumeObj?.aiAnalysis?.technicalStrengths && Array.isArray(resumeObj.aiAnalysis.technicalStrengths)) {
    evidenceLines.push(...resumeObj.aiAnalysis.technicalStrengths);
  }
  if (matchObj?.experienceEvidence && Array.isArray(matchObj.experienceEvidence)) {
    evidenceLines.push(...matchObj.experienceEvidence);
  }
  if (evidenceLines.length === 0) {
    evidenceLines.push(`Candidate submitted application for ${job.title} on ${new Date(application.appliedAt).toLocaleDateString()}.`);
  }

  const concerns: string[] = [];
  if (matchObj?.concerns && Array.isArray(matchObj.concerns) && matchObj.concerns.length > 0) {
    concerns.push(...matchObj.concerns);
  } else if (missingSkills.length > 0) {
    concerns.push(`Missing verified evidence for required skills: ${missingSkills.slice(0, 3).join(', ')}`);
  } else {
    concerns.push('No significant evidence gaps identified.');
  }

  const interviewFocus: string[] = [];
  if (missingSkills.length > 0) {
    interviewFocus.push(`Assess depth and practical experience with missing required skills: ${missingSkills.slice(0, 3).join(', ')}.`);
  }
  interviewFocus.push(`Evaluate past project impact and role responsibilities relevant to ${job.title}.`);
  interviewFocus.push(`Discuss team collaboration, architectural design choices, and system scalability.`);

  return {
    overallScore: matchScore,
    recommendation: rec,
    dimensionScores: {
      skillScore: matchObj ? matchObj.skillScore : 70,
      experienceScore: matchObj ? matchObj.experienceScore : 75,
      requiredSkillScore: matchObj ? matchObj.requiredSkillScore : 70,
      projectEvidenceScore: matchObj ? matchObj.projectEvidenceScore : 80,
      educationCertificationScore: matchObj ? matchObj.educationCertificationScore : 85,
      roleAlignmentScore: matchObj ? matchObj.roleAlignmentScore : 75,
    },
    strongMatches: matchedSkills,
    partialMatches: partialSkills,
    missingOrUnclear: missingSkills,
    evidence: evidenceLines,
    concerns,
    interviewFocus,
    confidence,
  };
}

// POST /api/applications/:id/withdraw
export async function withdrawApplication(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Application ID format' },
    });
    return;
  }

  const application = await Application.findById(id);
  if (!application) {
    res.status(404).json({
      success: false,
      error: { code: 'APPLICATION_NOT_FOUND', message: 'Application record not found' },
    });
    return;
  }

  if (application.candidateId.toString() !== req.user!.userId) {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Cannot withdraw an application belonging to another candidate' },
    });
    return;
  }

  try {
    const updated = await transitionApplicationStatus(
      application,
      'withdrawn',
      new mongoose.Types.ObjectId(req.user!.userId),
      req.ip
    );

    res.status(200).json({
      success: true,
      data: {
        application: updated.toJSON(),
      },
    });
  } catch (err: unknown) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_TRANSITION', message: (err as Error).message },
    });
  }
}

// GET /api/jobs/:jobId/applications
export async function getJobApplications(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(200).json({
      success: true,
      data: { applications: [], page: 1, limit: 50, total: 0, totalPages: 0 },
    });
    return;
  }

  const jobId = req.params.jobId as string;
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '50', 10);
  const statusFilter = req.query.status as string;
  const search = req.query.search as string;

  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Job ID format' },
    });
    return;
  }

  const job = await Job.findById(jobId);
  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  // Security Check: Only job creator, assigned hiring manager, or admin
  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized to view applications for this job' },
    });
    return;
  }

  const filter: Record<string, unknown> = { jobId: job._id };
  if (statusFilter) {
    filter.status = statusFilter;
  }

  const applications = await Application.find(filter)
    .sort({ createdAt: -1 })
    .populate('candidateId', 'firstName lastName email avatarUrl phone');

  // Fetch candidate profiles & matches to enrich cards
  const candidateUserIds = applications.map((a) => a.candidateId._id);
  const profiles = await CandidateProfile.find({ userId: { $in: candidateUserIds } });
  const matches = await CandidateMatch.find({ jobId: job._id, candidateId: { $in: candidateUserIds } });

  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
  const matchMap = new Map(matches.map((m) => [m.candidateId.toString(), m]));

  let enrichedApps = applications.map((app) => {
    const json = app.toJSON();
    const candObj = app.candidateId as unknown as { _id: mongoose.Types.ObjectId; firstName: string; lastName: string; email: string };
    const candIdStr = candObj?._id ? candObj._id.toString() : '';
    const prof = profileMap.get(candIdStr);
    const match = matchMap.get(candIdStr);
    return {
      ...json,
      candidateProfile: prof ? prof.toJSON() : null,
      match: match ? match.toJSON() : null,
    };
  });

  if (search) {
    const s = search.toLowerCase();
    enrichedApps = enrichedApps.filter((a) => {
      const candObj = a.candidateId as unknown as { firstName?: string; lastName?: string; email?: string };
      const nameMatch = `${candObj?.firstName || ''} ${candObj?.lastName || ''}`.toLowerCase().includes(s);
      const emailMatch = (candObj?.email || '').toLowerCase().includes(s);
      const skillMatch = (a.candidateProfile?.skills || []).some((sk: string) => sk.toLowerCase().includes(s));
      return nameMatch || emailMatch || skillMatch;
    });
  }

  const total = enrichedApps.length;
  const skip = (page - 1) * limit;
  const paginatedApps = enrichedApps.slice(skip, skip + limit);

  res.status(200).json({
    success: true,
    data: {
      applications: paginatedApps,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

// PATCH /api/applications/:id/status
export async function updateApplicationStatus(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: { code: 'DATABASE_OFFLINE', message: 'Database connection is temporarily reconnecting to MongoDB Atlas. Please retry.' },
    });
    return;
  }

  const id = req.params.id as string;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Application ID format' },
    });
    return;
  }

  if (!status) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Target status is required' },
    });
    return;
  }

  const application = await Application.findById(id).populate('jobId');
  if (!application) {
    res.status(404).json({
      success: false,
      error: { code: 'APPLICATION_NOT_FOUND', message: 'Application record not found' },
    });
    return;
  }

  const job = application.jobId as unknown as IJob;
  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized to update applications for another recruiter job' },
    });
    return;
  }

  try {
    const updated = await transitionApplicationStatus(
      application,
      status as ApplicationStatus,
      new mongoose.Types.ObjectId(req.user!.userId),
      req.ip
    );

    res.status(200).json({
      success: true,
      data: {
        application: updated.toJSON(),
      },
    });
  } catch (err: unknown) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_TRANSITION', message: (err as Error).message },
    });
  }
}

// PATCH /api/applications/:id/notes
export async function updateApplicationNotes(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: { code: 'DATABASE_OFFLINE', message: 'Database connection is temporarily reconnecting to MongoDB Atlas. Please retry.' },
    });
    return;
  }

  const id = req.params.id as string;
  const { recruiterNotes } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Application ID format' },
    });
    return;
  }

  const application = await Application.findById(id).populate('jobId');
  if (!application) {
    res.status(404).json({
      success: false,
      error: { code: 'APPLICATION_NOT_FOUND', message: 'Application record not found' },
    });
    return;
  }

  const job = application.jobId as unknown as IJob;
  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized' },
    });
    return;
  }

  application.recruiterNotes = recruiterNotes || '';
  await application.save();

  await logAudit({
    actorUserId: new mongoose.Types.ObjectId(req.user!.userId),
    action: 'recruiter_note_added',
    targetUserId: application.candidateId,
    metadata: { applicationId: application._id.toString() },
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: {
      application: application.toJSON(),
    },
  });
}
