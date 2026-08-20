import { Request, Response } from 'express';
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
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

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

  // Security Rule: In production, public registration allows candidate accounts only.
  // In development/testing, elevated roles can be assigned for test seeding.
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

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user || !user.passwordHash) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      },
    });
    return;
  }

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
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'User account not active or no longer exists.',
        },
      });
      return;
    }

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);

    res.cookie('refreshToken', newRefreshToken, getCookieOptions());

    res.status(200).json({
      success: true,
      data: {
        user: user.toJSON(),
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

  const user = await User.findById(req.user.userId);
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

  res.status(200).json({
    success: true,
    data: {
      user: user.toJSON(),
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

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (user) {
    const rawResetToken = await createDatabaseToken(user._id, 'password_reset', 60);
    logger.info(`[DEV RESET TOKEN] Password reset requested for ${user.email}. Token: ${rawResetToken}`);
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

  const userId = await verifyAndConsumeDatabaseToken(token, 'password_reset');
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

  const userId = await verifyAndConsumeDatabaseToken(token, 'email_verification');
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
