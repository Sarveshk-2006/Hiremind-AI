import mongoose, { Schema, Document } from 'mongoose';

export type NotificationType =
  | 'application_submitted'
  | 'application_stage_changed'
  | 'candidate_shortlisted'
  | 'interview_scheduled'
  | 'offer_extended'
  | 'candidate_hired';

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'application_submitted',
        'application_stage_changed',
        'candidate_shortlisted',
        'interview_scheduled',
        'offer_extended',
        'candidate_hired',
      ],
      required: true,
    },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification =
  mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
