import mongoose, { Schema, Document, Model } from 'mongoose';

export type AuditAction =
  | 'registration'
  | 'login'
  | 'logout'
  | 'password_reset'
  | 'role_change'
  | 'account_activation'
  | 'account_deactivation'
  | 'job_created'
  | 'job_published'
  | 'job_paused'
  | 'job_closed'
  | 'application_created'
  | 'application_status_changed'
  | 'application_withdrawn'
  | 'shortlist_candidate'
  | 'interview_stage_started'
  | 'assessment_stage_started'
  | 'offer_extended'
  | 'candidate_hired'
  | 'candidate_rejected'
  | 'recruiter_note_added'
  | 'resume_uploaded'
  | 'match_analysis_started'
  | 'match_analysis_completed'
  | 'match_analysis_failed'
  | 'match_viewed'
  | 'match_recalculated';

export interface IAuditLog extends Document {
  actorUserId?: mongoose.Types.ObjectId;
  action: AuditAction;
  targetUserId?: mongoose.Types.ObjectId;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: Date;
}

const AuditLogSchema: Schema<IAuditLog> = new Schema(
  {
    actorUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    targetUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

export const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
