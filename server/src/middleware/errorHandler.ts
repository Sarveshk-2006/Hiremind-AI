import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface ApiError extends Error {
  statusCode?: number;
  details?: unknown;
}

export const errorHandler = (
  err: ApiError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  logger.error(`API Error [${req.method} ${req.url}]: ${message}`, {
    statusCode,
    stack: env.nodeEnv === 'development' ? err.stack : undefined,
  });

  res.status(statusCode).json({
    success: false,
    service: 'HireMind AI API',
    message,
    ...(err.details ? { details: err.details } : {}),
    ...(env.nodeEnv === 'development' ? { stack: err.stack } : {}),
  });
};
