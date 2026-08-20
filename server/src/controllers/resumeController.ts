import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import mongoose from 'mongoose';
import { Resume, IResume } from '../models/Resume';
import { Application } from '../models/Application';
import { Job } from '../models/Job';
import { ResumeStorageService } from '../services/storage/ResumeStorageService';
import { ResumeTextExtractionService } from '../services/extraction/ResumeTextExtractionService';
import { ResumeAnalysisService } from '../services/ai/ResumeAnalysisService';
import { logAudit } from '../services/auditService';
import { logger } from '../utils/logger';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// In-memory fallback store for offline development & test execution
const inMemoryResumes: Record<string, Partial<IResume>> = {};

// Helper to ensure MongoDB _id and id are normalized consistently
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatResumeResponse(resumeDoc: any) {
  if (!resumeDoc) return resumeDoc;
  const json = typeof resumeDoc.toJSON === 'function' ? resumeDoc.toJSON() : resumeDoc;
  const id = String(json.id || json._id || '');
  return {
    ...json,
    id,
    _id: id,
  };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const validMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ];

    if (validMimes.includes(file.mimetype) || ['.pdf', '.docx', '.doc'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file format. Only PDF (.pdf) and Word (.docx) documents are allowed.'));
    }
  },
}).single('resume');

export const uploadMiddleware = (req: Request, res: Response, next: () => void) => {
  upload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(413).json({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'File size exceeds maximum limit of 10MB.',
          },
        });
        return;
      }
      res.status(400).json({
        success: false,
        error: { code: 'UPLOAD_ERROR', message: err.message },
      });
      return;
    } else if (err) {
      res.status(400).json({
        success: false,
        error: { code: 'INVALID_FILE', message: err.message },
      });
      return;
    }
    next();
  });
};

// POST /api/resumes/upload
export async function uploadResume(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  if (!req.file) {
    res.status(400).json({ success: false, error: { code: 'MISSING_FILE', message: 'Please select a PDF or DOCX file to upload.' } });
    return;
  }

  const candidateId = req.user.userId;
  const originalName = req.file.originalname;
  const mimeType = req.file.mimetype;
  const fileSize = req.file.size;

  try {
    const storageResult = await ResumeStorageService.saveFile(req.file.buffer, originalName, mimeType);

    if (mongoose.connection.readyState === 1) {
      try {
        const existingCount = await Resume.countDocuments({ candidateId });
        const isFirstResume = existingCount === 0;

        const newResume = await Resume.create({
          candidateId,
          fileName: originalName,
          storedFileName: storageResult.storageKey,
          mimeType,
          fileSize,
          storageKey: storageResult.storageKey,
          storageUrl: storageResult.storageUrl,
          isActive: isFirstResume,
          status: 'uploaded',
          uploadedAt: new Date(),
        });

        await logAudit({
          actorUserId: candidateId,
          action: 'resume_uploaded',
          targetUserId: candidateId,
          ipAddress: req.ip || '',
        });

        const formattedResume = formatResumeResponse(newResume);

        res.status(201).json({
          success: true,
          data: {
            resume: formattedResume,
          },
        });
        return;
      } catch (dbError) {
        logger.warn(`[RESUME DB FALLBACK] DB write failed: ${(dbError as Error).message}. Using in-memory store.`);
      }
    }

    // In-Memory Fallback
    const id = new mongoose.Types.ObjectId().toString();
    const candidateResumes = Object.values(inMemoryResumes).filter((r) => r.candidateId?.toString() === candidateId);
    const isFirstResume = candidateResumes.length === 0;

    const memResume: Partial<IResume> = {
      _id: id as unknown as mongoose.Types.ObjectId,
      candidateId: candidateId as unknown as mongoose.Types.ObjectId,
      fileName: originalName,
      storedFileName: storageResult.storageKey,
      mimeType,
      fileSize,
      storageKey: storageResult.storageKey,
      storageUrl: storageResult.storageUrl,
      isActive: isFirstResume,
      status: 'uploaded',
      uploadedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    inMemoryResumes[id] = memResume;

    res.status(201).json({
      success: true,
      data: {
        resume: formatResumeResponse({ id, ...memResume }),
      },
    });
  } catch (error) {
    logger.error(`[RESUME UPLOAD ERROR] ${(error as Error).message}`);
    res.status(500).json({
      success: false,
      error: { code: 'STORAGE_ERROR', message: 'Failed to store resume document.' },
    });
  }
}

// POST /api/resumes/:id/process
export async function processResume(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  const id = req.params.id as string;
  if (!id || id === 'undefined' || id.trim() === '') {
    res.status(400).json({ success: false, error: { code: 'INVALID_RESUME_ID', message: 'A valid resume ID is required for AI processing.' } });
    return;
  }

  const resume = mongoose.connection.readyState === 1 ? await Resume.findById(id).catch(() => null) : null;
  const memResume = inMemoryResumes[id];

  if (!resume && !memResume) {
    res.status(404).json({ success: false, error: { code: 'RESUME_NOT_FOUND', message: 'Resume document not found.' } });
    return;
  }

  const candId = resume ? resume.candidateId.toString() : memResume?.candidateId?.toString();

  if (candId !== req.user.userId && req.user.role !== 'admin') {
    res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to process this resume.' } });
    return;
  }

  const storageKey = (resume ? resume.storageKey : memResume?.storageKey) || '';
  const mimeType = (resume ? resume.mimeType : memResume?.mimeType) || 'application/pdf';
  const fileName = (resume ? resume.fileName : memResume?.fileName) || 'resume.pdf';

  try {
    const fileBuffer = await ResumeStorageService.getFileBuffer(storageKey);

    // 1. Text Extraction
    const extractedText = await ResumeTextExtractionService.extractText(fileBuffer, mimeType, fileName);
    logger.info(`[RESUME EXTRACTION SUCCESS] Resume ID: ${id}, Mime: ${mimeType}, Chars: ${extractedText.length}`);

    // 2. AI Intelligence Analysis via Gemini
    const aiResult = await ResumeAnalysisService.analyzeResume(extractedText);

    if (resume) {
      resume.extractedText = extractedText;
      resume.parsedData = aiResult.parsedData;
      resume.aiAnalysis = aiResult.aiAnalysis;
      resume.status = 'completed';
      resume.processedAt = new Date();
      resume.errorMessage = undefined;
      await resume.save();

      res.status(200).json({
        success: true,
        data: { resume: formatResumeResponse(resume) },
      });
      return;
    }

    if (memResume) {
      memResume.extractedText = extractedText;
      memResume.parsedData = aiResult.parsedData;
      memResume.aiAnalysis = aiResult.aiAnalysis;
      memResume.status = 'completed';
      memResume.processedAt = new Date();
      memResume.errorMessage = undefined;

      res.status(200).json({
        success: true,
        data: { resume: formatResumeResponse({ id, ...memResume }) },
      });
      return;
    }
  } catch (error) {
    const errorMsg = (error as Error).message || 'Failed to process resume.';
    logger.error(`[RESUME PROCESSING FAILED] Resume ID: ${id}, Error: ${errorMsg}`);

    if (resume) {
      resume.status = 'failed';
      resume.errorMessage = errorMsg;
      await resume.save();
    } else if (memResume) {
      memResume.status = 'failed';
      memResume.errorMessage = errorMsg;
    }

    res.status(422).json({
      success: false,
      error: { code: 'PROCESSING_FAILED', message: errorMsg },
    });
  }
}

// GET /api/resumes/me
export async function getMyResumes(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  if (mongoose.connection.readyState === 1) {
    try {
      const dbResumes = await Resume.find({ candidateId: req.user.userId }).sort({ createdAt: -1 });
      res.status(200).json({
        success: true,
        data: { resumes: dbResumes.map(formatResumeResponse) },
      });
      return;
    } catch (dbError) {
      logger.warn(`[RESUME DB FALLBACK] ${(dbError as Error).message}`);
    }
  }

  const memResumes = Object.entries(inMemoryResumes)
    .filter(([, r]) => r.candidateId?.toString() === req.user?.userId)
    .map(([id, r]) => formatResumeResponse({ id, ...r }));

  res.status(200).json({
    success: true,
    data: { resumes: memResumes },
  });
}

// GET /api/resumes/:id
export async function getResumeById(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  const id = req.params.id as string;
  if (!id || id === 'undefined' || id.trim() === '') {
    res.status(400).json({ success: false, error: { code: 'INVALID_RESUME_ID', message: 'A valid resume ID is required.' } });
    return;
  }

  const dbResume = mongoose.connection.readyState === 1 ? await Resume.findById(id).catch(() => null) : null;
  const memResume = inMemoryResumes[id];

  if (!dbResume && !memResume) {
    res.status(404).json({ success: false, error: { code: 'RESUME_NOT_FOUND', message: 'Resume document not found.' } });
    return;
  }

  const candId = dbResume ? dbResume.candidateId.toString() : memResume?.candidateId?.toString();
  const isOwner = candId === req.user.userId;
  const isAdmin = req.user.role === 'admin';

  let isAuthorizedRecruiter = false;

  if (['recruiter', 'hiring_manager'].includes(req.user.role) && mongoose.connection.readyState === 1) {
    try {
      const recruiterJobs = await Job.find({ createdBy: req.user.userId }).select('_id');
      const jobIds = recruiterJobs.map((j) => j._id);
      const hasApplication = await Application.exists({ candidateId: candId, jobId: { $in: jobIds } });
      if (hasApplication) isAuthorizedRecruiter = true;
    } catch (err) {
      logger.warn(`[RECRUITER DB CHECK] ${(err as Error).message}`);
    }
  }

  if (!isOwner && !isAdmin && !isAuthorizedRecruiter) {
    res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Access denied. You can only view resumes belonging to candidates who have applied to your active job requisitions.',
      },
    });
    return;
  }

  const output = dbResume ? formatResumeResponse(dbResume) : formatResumeResponse({ id, ...memResume });

  res.status(200).json({
    success: true,
    data: { resume: output },
  });
}

// PATCH /api/resumes/:id/active
export async function setActiveResume(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  const id = req.params.id as string;
  if (!id || id === 'undefined' || id.trim() === '') {
    res.status(400).json({ success: false, error: { code: 'INVALID_RESUME_ID', message: 'A valid resume ID is required.' } });
    return;
  }

  const dbResume = mongoose.connection.readyState === 1 ? await Resume.findById(id).catch(() => null) : null;
  const memResume = inMemoryResumes[id];

  if (!dbResume && !memResume) {
    res.status(404).json({ success: false, error: { code: 'RESUME_NOT_FOUND', message: 'Resume document not found.' } });
    return;
  }

  const candId = dbResume ? dbResume.candidateId.toString() : memResume?.candidateId?.toString();

  if (candId !== req.user.userId) {
    res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'You can only set your own resumes as active.' } });
    return;
  }

  if (dbResume) {
    await Resume.updateMany({ candidateId: req.user.userId }, { isActive: false });
    dbResume.isActive = true;
    await dbResume.save();
    res.status(200).json({ success: true, data: { resume: formatResumeResponse(dbResume) } });
    return;
  }

  if (memResume) {
    Object.values(inMemoryResumes).forEach((r) => {
      if (r.candidateId?.toString() === req.user?.userId) r.isActive = false;
    });
    memResume.isActive = true;
    res.status(200).json({ success: true, data: { resume: formatResumeResponse({ id, ...memResume }) } });
  }
}

// DELETE /api/resumes/:id
export async function deleteResume(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  const id = req.params.id as string;
  if (!id || id === 'undefined' || id.trim() === '') {
    res.status(400).json({ success: false, error: { code: 'INVALID_RESUME_ID', message: 'A valid resume ID is required.' } });
    return;
  }

  const dbResume = mongoose.connection.readyState === 1 ? await Resume.findById(id).catch(() => null) : null;
  const memResume = inMemoryResumes[id];

  if (!dbResume && !memResume) {
    res.status(404).json({ success: false, error: { code: 'RESUME_NOT_FOUND', message: 'Resume document not found.' } });
    return;
  }

  const candId = dbResume ? dbResume.candidateId.toString() : memResume?.candidateId?.toString();

  if (candId !== req.user.userId && req.user.role !== 'admin') {
    res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'You do not have permission to delete this resume.' } });
    return;
  }

  const storageKey = (dbResume ? dbResume.storageKey : memResume?.storageKey) || '';
  await ResumeStorageService.deleteFile(storageKey);

  if (dbResume) {
    await dbResume.deleteOne();
  } else if (memResume) {
    delete inMemoryResumes[id];
  }

  res.status(200).json({
    success: true,
    data: { message: 'Resume deleted successfully.' },
  });
}
