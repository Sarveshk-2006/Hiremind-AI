import { Request, Response } from 'express';

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    service: 'HireMind AI API',
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
  });
};
