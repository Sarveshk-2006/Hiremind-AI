import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import { env } from './config/env';
import apiRouter from './routes';
import { notFoundHandler } from './middleware/notFound';
import { errorHandler } from './middleware/errorHandler';

export const createApp = (): Application => {
  const app: Application = express();

  // Security Middleware
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // Cookie Parser
  app.use(cookieParser());

  // CORS Configuration
  const allowedOrigins = [
    env.clientUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || env.nodeEnv === 'development') {
          callback(null, true);
        } else {
          callback(new Error('CORS policy restriction: Origin not permitted.'));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Request Body Parsing with Size Limits
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Serve static uploads directory
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // HTTP Request Logging
  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  // API Routes Mounting
  app.use('/api', apiRouter);

  // Unmatched Route (404) Handler
  app.use(notFoundHandler);

  // Centralized Error Handling Middleware
  app.use(errorHandler);

  return app;
};
