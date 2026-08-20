import { Request, Response } from 'express';
import { Job } from '../models/Job';
import { Application } from '../models/Application';
import { createJobSchema, updateJobSchema } from '../validators/jobValidators';
import { logAudit } from '../services/auditService';
import mongoose from 'mongoose';

// Helper slug generator
function generateSlug(title: string): string {
  const cleanTitle = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
  return `${cleanTitle}-${Date.now().toString(36)}`;
}

// POST /api/jobs
export async function createJob(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: { code: 'DATABASE_OFFLINE', message: 'Database connection is temporarily reconnecting to MongoDB Atlas. Please retry.' },
    });
    return;
  }

  const result = createJobSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: result.error.errors[0]?.message || 'Invalid job configuration',
        details: result.error.format(),
      },
    });
    return;
  }

  const jobData = result.data;
  const slug = generateSlug(jobData.title);

  const newJob = await Job.create({
    ...jobData,
    slug,
    createdBy: new mongoose.Types.ObjectId(req.user!.userId),
    publishedAt: jobData.status === 'published' ? new Date() : undefined,
  });

  await logAudit({
    actorUserId: req.user!.userId,
    action: newJob.status === 'published' ? 'job_published' : 'job_created',
    metadata: { jobId: newJob._id.toString(), title: newJob.title, status: newJob.status },
    ipAddress: req.ip || '',
  });

  res.status(201).json({
    success: true,
    data: {
      job: newJob.toJSON(),
    },
  });
}

// GET /api/jobs
export async function getJobs(req: Request, res: Response): Promise<void> {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '12', 10);
  const search = req.query.search as string;
  const department = req.query.department as string;
  const location = req.query.location as string;
  const employmentType = req.query.employmentType as string;
  const workplaceType = req.query.workplaceType as string;
  const experienceLevel = req.query.experienceLevel as string;
  const statusParam = req.query.status as string;
  const mineOnly = req.query.mine === 'true';

  const filter: Record<string, unknown> = {};

  const userRole = req.user?.role;
  const isRecruiterOrAdmin = userRole === 'recruiter' || userRole === 'admin' || userRole === 'hiring_manager';

  if (!isRecruiterOrAdmin) {
    // Candidates & Public: Only published non-expired jobs
    filter.status = 'published';
  } else {
    // Recruiters & Admins can filter by specific status
    if (statusParam) {
      filter.status = statusParam;
    }
    if (mineOnly) {
      filter.createdBy = req.user!.userId;
    }
  }

  if (department) filter.department = { $regex: department, $options: 'i' };
  if (location) filter.location = { $regex: location, $options: 'i' };
  if (employmentType) filter.employmentType = employmentType;
  if (workplaceType) filter.workplaceType = workplaceType;
  if (experienceLevel) filter.experienceLevel = experienceLevel;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { skills: { $regex: search, $options: 'i' } },
      { department: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Job.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      items: items.map((j) => j.toJSON()),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

// GET /api/jobs/:id
export async function getJobById(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Job ID format' },
    });
    return;
  }

  const job = await Job.findById(id).populate('createdBy', 'firstName lastName email');
  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  const userRole = req.user?.role;
  const isRecruiterOrAdmin = userRole === 'recruiter' || userRole === 'admin' || userRole === 'hiring_manager';

  // Access Rule: Non-published jobs are restricted from candidates/public
  if (job.status !== 'published' && !isRecruiterOrAdmin) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found or not published' },
    });
    return;
  }

  let applicantCount = 0;
  if (isRecruiterOrAdmin) {
    applicantCount = await Application.countDocuments({ jobId: job._id });
  }

  res.status(200).json({
    success: true,
    data: {
      job: job.toJSON(),
      ...(isRecruiterOrAdmin ? { applicantCount } : {}),
    },
  });
}

// PATCH /api/jobs/:id
export async function updateJob(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Job ID format' },
    });
    return;
  }

  const job = await Job.findById(id);
  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized to modify another recruiter job' },
    });
    return;
  }

  const result = updateJobSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: result.error.errors[0]?.message || 'Invalid job update payload',
      },
    });
    return;
  }

  Object.assign(job, result.data);
  await job.save();

  res.status(200).json({
    success: true,
    data: {
      job: job.toJSON(),
    },
  });
}

// DELETE /api/jobs/:id
export async function deleteJob(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_ID', message: 'Invalid Job ID format' },
    });
    return;
  }

  const job = await Job.findById(id);
  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized to delete another recruiter job' },
    });
    return;
  }

  await Job.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    data: { message: 'Job deleted successfully' },
  });
}

// POST /api/jobs/:id/publish
export async function publishJob(req: Request, res: Response): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      error: { code: 'DATABASE_OFFLINE', message: 'Database connection is temporarily reconnecting to MongoDB Atlas. Please retry.' },
    });
    return;
  }

  const id = req.params.id as string;
  const job = await Job.findById(id);

  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized' },
    });
    return;
  }

  job.status = 'published';
  job.publishedAt = new Date();
  await job.save();

  await logAudit({
    actorUserId: req.user!.userId,
    action: 'job_published',
    metadata: { jobId: job._id.toString(), title: job.title },
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: { job: job.toJSON() },
  });
}

// POST /api/jobs/:id/pause
export async function pauseJob(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;
  const job = await Job.findById(id);

  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized' },
    });
    return;
  }

  job.status = 'paused';
  await job.save();

  await logAudit({
    actorUserId: req.user!.userId,
    action: 'job_paused',
    metadata: { jobId: job._id.toString(), title: job.title },
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: { job: job.toJSON() },
  });
}

// POST /api/jobs/:id/close
export async function closeJob(req: Request, res: Response): Promise<void> {
  const id = req.params.id as string;
  const job = await Job.findById(id);

  if (!job) {
    res.status(404).json({
      success: false,
      error: { code: 'JOB_NOT_FOUND', message: 'Job posting not found' },
    });
    return;
  }

  if (job.createdBy.toString() !== req.user!.userId && req.user!.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: { code: 'FORBIDDEN', message: 'Unauthorized' },
    });
    return;
  }

  job.status = 'closed';
  job.closedAt = new Date();
  await job.save();

  await logAudit({
    actorUserId: req.user!.userId,
    action: 'job_closed',
    metadata: { jobId: job._id.toString(), title: job.title },
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: { job: job.toJSON() },
  });
}
