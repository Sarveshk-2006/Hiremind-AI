import { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db';

export const getHealthStatus = (req: Request, res: Response): void => {
  const dbStatus = getDatabaseStatus();

  res.status(200).json({
    success: true,
    service: 'HireMind AI API',
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus.state,
      connected: dbStatus.state === 'connected',
      ...(dbStatus.host ? { host: dbStatus.host } : {}),
      ...(dbStatus.name ? { name: dbStatus.name } : {}),
    },
  });
};
