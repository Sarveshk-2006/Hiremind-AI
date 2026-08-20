import { Request, Response } from 'express';
import { User, USER_ROLES, UserRole } from '../models/User';
import { logAudit } from '../services/auditService';

// GET /api/admin/users
export async function listUsers(req: Request, res: Response): Promise<void> {
  const page = parseInt((req.query.page as string) || '1', 10);
  const limit = parseInt((req.query.limit as string) || '20', 10);
  const role = req.query.role as string;
  const status = req.query.status as string;
  const search = req.query.search as string;

  const filter: Record<string, unknown> = {};

  if (role && USER_ROLES.includes(role as UserRole)) {
    filter.role = role;
  }

  if (status === 'active') {
    filter.isActive = true;
  } else if (status === 'inactive') {
    filter.isActive = false;
  }

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map((u) => u.toJSON()),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
}

// PATCH /api/admin/users/:id/role
export async function updateUserRole(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { role } = req.body;

  if (!role || !USER_ROLES.includes(role as UserRole)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: `Invalid role specified. Allowed roles: ${USER_ROLES.join(', ')}`,
      },
    });
    return;
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'Target user not found.',
      },
    });
    return;
  }

  const oldRole = targetUser.role;
  if (oldRole === role) {
    res.status(200).json({
      success: true,
      data: {
        user: targetUser.toJSON(),
      },
    });
    return;
  }

  targetUser.role = role as UserRole;
  await targetUser.save();

  await logAudit({
    actorUserId: req.user?.userId,
    action: 'role_change',
    targetUserId: targetUser._id,
    metadata: { oldRole, newRole: role },
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: {
      user: targetUser.toJSON(),
    },
  });
}

// PATCH /api/admin/users/:id/status
export async function updateUserStatus(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'isActive boolean flag is required.',
      },
    });
    return;
  }

  const targetUser = await User.findById(id);
  if (!targetUser) {
    res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'Target user not found.',
      },
    });
    return;
  }

  if (targetUser.role === 'admin' && !isActive) {
    const activeAdminCount = await User.countDocuments({ role: 'admin', isActive: true });
    if (activeAdminCount <= 1) {
      res.status(400).json({
        success: false,
        error: {
          code: 'LAST_ADMIN_PROTECTION',
          message: 'Cannot deactivate the last active admin user.',
        },
      });
      return;
    }
  }

  targetUser.isActive = isActive;
  await targetUser.save();

  const auditAction = isActive ? 'account_activation' : 'account_deactivation';
  await logAudit({
    actorUserId: req.user?.userId,
    action: auditAction,
    targetUserId: targetUser._id,
    ipAddress: req.ip || '',
  });

  res.status(200).json({
    success: true,
    data: {
      user: targetUser.toJSON(),
    },
  });
}
