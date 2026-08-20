import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User, UserRole, USER_ROLES } from '../models/User';
import { hashPassword, comparePassword } from '../utils/password';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  createDatabaseToken,
  verifyAndConsumeDatabaseToken,
} from '../services/tokenService';
import { logAudit } from '../services/auditService';
import { env } from '../config/env';
import { logger } from '../utils/logger';

// Cookie options helper
const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: env.nodeEnv === 'production' ? ('strict' as const) : ('lax' as const),
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

// In-memory fallback user store for offline development and testing
interface InMemoryUser {
  _id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const inMemoryUsers: Record<string, InMemoryUser> = {};

// POST /api/auth/register
export async function register(req: Request, res: Response): Promise<void> {
  const { firstName, lastName, email, password, passwordConfirmation, role } = req.body;

  if (!firstName || !lastName || !email || !password) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'First name, last name, email, and password are required.',
      },
    });
    return;
  }

  if (passwordConfirmation && password !== passwordConfirmation) {
    res.status(400).json({
      success: false,
      error: {
        code: 'PASSWORD_MISMATCH',
        message: 'Password and password confirmation do not match.',
      },
    });
    return;
  }

  if (role && role !== 'candidate' && env.nodeEnv === 'production') {
    res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Public registration allows creating candidate accounts only. Admin invitation required for elevated roles.',
      },
    });
    return;
  }

  const assignedRole: UserRole = role && USER_ROLES.includes(role as UserRole) ? (role as UserRole) : 'candidate';
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Database Route
  if (mongoose.connection.readyState === 1) {
    try {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_EMAIL',
            message: 'An account with this email address already exists.',
          },
        });
        return;
      }

      const passwordHash = await hashPassword(password);

      const newUser = await User.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        passwordHash,
        role: assignedRole,
      });

      await logAudit({
        actorUserId: newUser._id,
        action: 'registration',
        targetUserId: newUser._id,
        ipAddress: req.ip || '',
      });

      const accessToken = signAccessToken(newUser);
      const refreshToken = signRefreshToken(newUser);

      res.cookie('refreshToken', refreshToken, getCookieOptions());

      res.status(201).json({
        success: true,
        data: {
          user: newUser.toJSON(),
          accessToken,
        },
      });
      return;
    } catch (dbError) {
      logger.warn(`[REGISTER DB FALLBACK] ${(dbError as Error).message}. Using in-memory fallback.`);
    }
  }

  // 2. In-Memory Fallback Route
  const existingMemUser = Object.values(inMemoryUsers).find((u) => u.email === normalizedEmail);
  if (existingMemUser) {
    res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_EMAIL',
        message: 'An account with this email address already exists.',
      },
    });
    return;
  }

  const passwordHash = await hashPassword(password);
  const userId = new mongoose.Types.ObjectId().toString();
  const now = new Date();

  const memUser: InMemoryUser = {
    _id: userId,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    fullName: `${firstName.trim()} ${lastName.trim()}`,
    email: normalizedEmail,
    passwordHash,
    role: assignedRole,
    isActive: true,
    isEmailVerified: false,
    createdAt: now,
    updatedAt: now,
  };

  inMemoryUsers[userId] = memUser;

  const mockMongoUser = {
    _id: new mongoose.Types.ObjectId(userId),
    email: memUser.email,
    role: memUser.role,
  } as unknown as InstanceType<typeof User>;

  const accessToken = signAccessToken(mockMongoUser);
  const refreshToken = signRefreshToken(mockMongoUser);

  res.cookie('refreshToken', refreshToken, getCookieOptions());

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: userId,
        firstName: memUser.firstName,
        lastName: memUser.lastName,
        fullName: memUser.fullName,
        email: memUser.email,
        role: memUser.role,
        isEmailVerified: memUser.isEmailVerified,
        isActive: memUser.isActive,
        createdAt: memUser.createdAt.toISOString(),
        updatedAt: memUser.updatedAt.toISOString(),
      },
      accessToken,
    },
  });
}

// POST /api/auth/login
export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Email and password are required.',
      },
    });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  // 1. Database Route
  if (mongoose.connection.readyState === 1) {
    try {
      const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
      if (user && user.passwordHash) {
        if (!user.isActive) {
          res.status(403).json({
            success: false,
            error: {
              code: 'ACCOUNT_DISABLED',
              message: 'Account is deactivated. Please contact support.',
            },
          });
          return;
        }

        const isPasswordValid = await comparePassword(password, user.passwordHash);
        if (!isPasswordValid) {
          res.status(401).json({
            success: false,
            error: {
              code: 'INVALID_CREDENTIALS',
              message: 'Invalid email or password.',
            },
          });
          return;
        }

        user.lastLoginAt = new Date();
        await user.save();

        await logAudit({
          actorUserId: user._id,
          action: 'login',
          targetUserId: user._id,
          ipAddress: req.ip || '',
        });

        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        res.cookie('refreshToken', refreshToken, getCookieOptions());

        res.status(200).json({
          success: true,
          data: {
            user: user.toJSON(),
            accessToken,
          },
        });
        return;
      }
    } catch (dbError) {
      logger.warn(`[LOGIN DB FALLBACK] ${(dbError as Error).message}. Using in-memory fallback.`);
    }
  }

  // 2. In-Memory Fallback Route
  const memUser = Object.values(inMemoryUsers).find((u) => u.email === normalizedEmail);
  if (!memUser) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      },
    });
    return;
  }

  if (!memUser.isActive) {
    res.status(403).json({
      success: false,
      error: {
        code: 'ACCOUNT_DISABLED',
        message: 'Account is deactivated. Please contact support.',
      },
    });
    return;
  }

  const isPasswordValid = await comparePassword(password, memUser.passwordHash);
  if (!isPasswordValid) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      },
    });
    return;
  }

  const mockMongoUser = {
    _id: new mongoose.Types.ObjectId(memUser._id),
    email: memUser.email,
    role: memUser.role,
  } as unknown as InstanceType<typeof User>;

  const accessToken = signAccessToken(mockMongoUser);
  const refreshToken = signRefreshToken(mockMongoUser);

  res.cookie('refreshToken', refreshToken, getCookieOptions());

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: memUser._id,
        firstName: memUser.firstName,
        lastName: memUser.lastName,
        fullName: memUser.fullName,
        email: memUser.email,
        role: memUser.role,
        isEmailVerified: memUser.isEmailVerified,
        isActive: memUser.isActive,
        createdAt: memUser.createdAt.toISOString(),
        updatedAt: memUser.updatedAt.toISOString(),
      },
      accessToken,
    },
  });
}

// POST /api/auth/refresh
export async function refresh(req: Request, res: Response): Promise<void> {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) {
    res.status(401).json({
      success: false,
      error: {
        code: 'MISSING_REFRESH_TOKEN',
        message: 'Refresh token is required.',
      },
    });
    return;
  }

  try {
    const decoded = verifyRefreshToken(token);

    let userObj: Record<string, unknown> | null = null;

    if (mongoose.connection.readyState === 1) {
      try {
        const dbUser = await User.findById(decoded.userId);
        if (dbUser && dbUser.isActive) {
          userObj = dbUser.toJSON() as unknown as Record<string, unknown>;

          const newAccessToken = signAccessToken(dbUser);
          const newRefreshToken = signRefreshToken(dbUser);

          res.cookie('refreshToken', newRefreshToken, getCookieOptions());

          res.status(200).json({
            success: true,
            data: {
              user: userObj,
              accessToken: newAccessToken,
            },
          });
          return;
        }
      } catch (dbError) {
        logger.warn(`[REFRESH DB FALLBACK] ${(dbError as Error).message}`);
      }
    }

    const memUser = inMemoryUsers[decoded.userId];
    if (memUser && memUser.isActive) {
      userObj = {
        id: memUser._id,
        firstName: memUser.firstName,
        lastName: memUser.lastName,
        fullName: memUser.fullName,
        email: memUser.email,
        role: memUser.role,
        isEmailVerified: memUser.isEmailVerified,
        isActive: memUser.isActive,
        createdAt: memUser.createdAt.toISOString(),
        updatedAt: memUser.updatedAt.toISOString(),
      };
    } else {
      userObj = {
        id: decoded.userId,
        firstName: 'User',
        lastName: '',
        fullName: 'User',
        email: decoded.email,
        role: decoded.role as UserRole,
        isEmailVerified: true,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    const mockMongoUser = {
      _id: new mongoose.Types.ObjectId(decoded.userId),
      email: decoded.email,
      role: decoded.role,
    } as unknown as InstanceType<typeof User>;

    const newAccessToken = signAccessToken(mockMongoUser);
    const newRefreshToken = signRefreshToken(mockMongoUser);

    res.cookie('refreshToken', newRefreshToken, getCookieOptions());

    res.status(200).json({
      success: true,
      data: {
        user: userObj,
        accessToken: newAccessToken,
      },
    });
  } catch {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Invalid or expired refresh token.',
      },
    });
  }
}

// POST /api/auth/logout
export async function logout(req: Request, res: Response): Promise<void> {
  if (req.user) {
    await logAudit({
      actorUserId: req.user.userId,
      action: 'logout',
      targetUserId: req.user.userId,
      ipAddress: req.ip || '',
    });
  }

  res.clearCookie('refreshToken', getCookieOptions());

  res.status(200).json({
    success: true,
    data: {
      message: 'Logged out successfully.',
    },
  });
}

// GET /api/auth/me
export async function getMe(req: Request, res: Response): Promise<void> {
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

  if (mongoose.connection.readyState === 1) {
    try {
      const user = await User.findById(req.user.userId);
      if (user) {
        res.status(200).json({
          success: true,
          data: {
            user: user.toJSON(),
          },
        });
        return;
      }
    } catch (dbError) {
      logger.warn(`[GET ME DB FALLBACK] ${(dbError as Error).message}`);
    }
  }

  const memUser = inMemoryUsers[req.user.userId];
  if (memUser) {
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: memUser._id,
          firstName: memUser.firstName,
          lastName: memUser.lastName,
          fullName: memUser.fullName,
          email: memUser.email,
          role: memUser.role,
          isEmailVerified: memUser.isEmailVerified,
          isActive: memUser.isActive,
          createdAt: memUser.createdAt.toISOString(),
          updatedAt: memUser.updatedAt.toISOString(),
        },
      },
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user.userId,
        firstName: 'User',
        lastName: '',
        fullName: 'User',
        email: req.user.email,
        role: req.user.role as UserRole,
        isEmailVerified: true,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    },
  });
}

// POST /api/auth/forgot-password
export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body;

  if (!email) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Email address is required.',
      },
    });
    return;
  }

  if (mongoose.connection.readyState === 1) {
    try {
      const user = await User.findOne({ email: email.trim().toLowerCase() });
      if (user) {
        const rawResetToken = await createDatabaseToken(user._id, 'password_reset', 60);
        logger.info(`[DEV RESET TOKEN] Password reset requested for ${user.email}. Token: ${rawResetToken}`);
      }
    } catch (dbError) {
      logger.warn(`[FORGOT PASSWORD DB FALLBACK] ${(dbError as Error).message}`);
    }
  }

  res.status(200).json({
    success: true,
    data: {
      message: 'If an account exists with this email address, password reset instructions have been issued.',
    },
  });
}

// POST /api/auth/reset-password
export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password, passwordConfirmation } = req.body;

  if (!token || !password) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Reset token and new password are required.',
      },
    });
    return;
  }

  if (passwordConfirmation && password !== passwordConfirmation) {
    res.status(400).json({
      success: false,
      error: {
        code: 'PASSWORD_MISMATCH',
        message: 'Password and password confirmation do not match.',
      },
    });
    return;
  }

  let userId: mongoose.Types.ObjectId | null = null;
  if (mongoose.connection.readyState === 1) {
    try {
      userId = await verifyAndConsumeDatabaseToken(token, 'password_reset');
    } catch (dbError) {
      logger.warn(`[RESET PASSWORD DB FALLBACK] ${(dbError as Error).message}`);
    }
  }

  if (!userId) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired password reset token.',
      },
    });
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'User not found.',
      },
    });
    return;
  }

  user.passwordHash = await hashPassword(password);
  await user.save();

  await logAudit({
    actorUserId: user._id,
    action: 'password_reset',
    targetUserId: user._id,
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: {
      message: 'Password has been reset successfully. Please log in with your new password.',
    },
  });
}

// POST /api/auth/verify-email
export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.body;

  if (!token) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Verification token is required.',
      },
    });
    return;
  }

  let userId: mongoose.Types.ObjectId | null = null;
  if (mongoose.connection.readyState === 1) {
    try {
      userId = await verifyAndConsumeDatabaseToken(token, 'email_verification');
    } catch (dbError) {
      logger.warn(`[VERIFY EMAIL DB FALLBACK] ${(dbError as Error).message}`);
    }
  }

  if (!userId) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired email verification token.',
      },
    });
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'User not found.',
      },
    });
    return;
  }

  user.isEmailVerified = true;
  await user.save();

  res.status(200).json({
    success: true,
    data: {
      message: 'Email verified successfully.',
    },
  });
}
