import { Router } from 'express';
import healthRoutes from './healthRoutes';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import adminRoutes from './adminRoutes';
import jobRoutes from './jobRoutes';
import applicationRoutes from './applicationRoutes';
import candidateProfileRoutes from './candidateProfileRoutes';
import resumeRoutes from './resumeRoutes';
import matchingRoutes from './matchingRoutes';
import notificationRoutes from './notificationRoutes';

const apiRouter = Router();

apiRouter.use('/', healthRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/jobs', jobRoutes);
apiRouter.use('/jobs/:jobId/matches', matchingRoutes);
apiRouter.use('/applications', applicationRoutes);
apiRouter.use('/candidates/profile', candidateProfileRoutes);
apiRouter.use('/resumes', resumeRoutes);
apiRouter.use('/notifications', notificationRoutes);

export default apiRouter;
