import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { verifyAccessToken, TokenPayload } from '../services/tokenService';
import { User, UserRole } from '../models/User';
import { logger } from '../utils/logger';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required. Please log in.',
        },
      });
      return;
    }

    const decoded = verifyAccessToken(token);

    // If database connection is active, verify user in database
    if (mongoose.connection.readyState === 1) {
      try {
        const user = await User.findById(decoded.userId).select('isActive role email');
        if (user) {
          if (!user.isActive) {
            res.status(403).json({
              success: false,
              error: {
                code: 'ACCOUNT_DISABLED',
                message: 'Account is deactivated. Please contact an administrator.',
              },
            });
            return;
          }

          req.user = {
            userId: user._id.toString(),
            email: user.email,
            role: user.role,
          };
          next();
          return;
        }
      } catch (dbError) {
        logger.warn(`[AUTH DB FALLBACK] Database lookup failed: ${(dbError as Error).message}. Relying on verified JWT payload.`);
      }
    }

    // Rely on verified JWT payload when database connection is offline or in retry state
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication token.',
      },
    });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required.',
        },
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. Insufficient role permissions.',
        },
      });
      return;
    }

    next();
  };
}
