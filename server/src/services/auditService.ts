import { AuditLog, AuditAction } from '../models/AuditLog';
import { logger } from '../utils/logger';
import mongoose from 'mongoose';

export interface AuditParams {
  actorUserId?: string | mongoose.Types.ObjectId;
  action: AuditAction;
  targetUserId?: string | mongoose.Types.ObjectId;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

export async function logAudit(params: AuditParams): Promise<void> {
  try {
    await AuditLog.create({
      actorUserId: params.actorUserId ? new mongoose.Types.ObjectId(params.actorUserId) : undefined,
      action: params.action,
      targetUserId: params.targetUserId ? new mongoose.Types.ObjectId(params.targetUserId) : undefined,
      metadata: params.metadata || {},
      ipAddress: params.ipAddress || '',
    });
  } catch (error) {
    logger.error('Failed to log audit event:', error);
  }
}
