import { Request, Response } from 'express';
import { User } from '../models/User';

// GET /api/users/me
export async function getProfile(req: Request, res: Response): Promise<void> {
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
        message: 'User profile not found.',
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

// PATCH /api/users/me
export async function updateProfile(req: Request, res: Response): Promise<void> {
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

  const { firstName, lastName, phone, avatarUrl, role, email } = req.body;

  // Security Check: Block attempts to mutate role or email directly on /me endpoint
  if (role || email) {
    res.status(400).json({
      success: false,
      error: {
        code: 'FORBIDDEN_FIELD',
        message: 'Role and email updates are restricted and cannot be modified via self-profile update.',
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
        message: 'User profile not found.',
      },
    });
    return;
  }

  if (firstName !== undefined) user.firstName = firstName.trim();
  if (lastName !== undefined) user.lastName = lastName.trim();
  if (phone !== undefined) user.phone = phone.trim();
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl.trim();

  await user.save();

  res.status(200).json({
    success: true,
    data: {
      user: user.toJSON(),
    },
  });
}
