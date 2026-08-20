import { IApplication, ApplicationStatus } from '../models/Application';
import { logAudit } from './auditService';
import { createNotification } from './notificationService';
import { NotificationType } from '../models/Notification';
import mongoose from 'mongoose';

// Map of allowed status transitions
const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  applied: ['screening', 'shortlisted', 'rejected', 'withdrawn'],
  screening: ['shortlisted', 'interview', 'rejected', 'withdrawn'],
  shortlisted: ['interview', 'assessment', 'rejected', 'withdrawn'],
  interview: ['assessment', 'offer', 'rejected', 'withdrawn'],
  assessment: ['offer', 'hired', 'rejected', 'withdrawn'],
  offer: ['hired', 'rejected', 'withdrawn'],
  hired: [], // Terminal state
  rejected: [], // Terminal state
  withdrawn: [], // Terminal state
};

export function isValidStatusTransition(
  currentStatus: ApplicationStatus,
  newStatus: ApplicationStatus
): boolean {
  if (currentStatus === newStatus) return true;
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(newStatus);
}

export async function transitionApplicationStatus(
  application: IApplication,
  newStatus: ApplicationStatus,
  actorUserId: mongoose.Types.ObjectId,
  ipAddress?: string
): Promise<IApplication> {
  const oldStatus = application.status;

  if (!isValidStatusTransition(oldStatus, newStatus)) {
    throw new Error(
      `Invalid status transition from '${oldStatus}' to '${newStatus}'.`
    );
  }

  application.status = newStatus;
  application.lastStatusChangedAt = new Date();

  if (newStatus === 'withdrawn') {
    application.withdrawnAt = new Date();
  }

  await application.save();

  const auditAction =
    newStatus === 'withdrawn' ? 'application_withdrawn' : 'application_status_changed';

  await logAudit({
    actorUserId,
    action: auditAction,
    targetUserId: application.candidateId,
    metadata: {
      applicationId: application._id.toString(),
      jobId: application.jobId.toString(),
      oldStatus,
      newStatus,
    },
    ipAddress,
  });

  // Trigger in-app notification for candidate
  let notifType: NotificationType = 'application_stage_changed';
  if (newStatus === 'shortlisted') notifType = 'candidate_shortlisted';
  else if (newStatus === 'interview') notifType = 'interview_scheduled';
  else if (newStatus === 'offer') notifType = 'offer_extended';
  else if (newStatus === 'hired') notifType = 'candidate_hired';

  await createNotification({
    userId: application.candidateId,
    title: `Application Stage: ${newStatus.toUpperCase()}`,
    message: `Your job application stage has been updated to '${newStatus}'.`,
    type: notifType,
    link: `/candidate/applications`,
  });

  return application;
}
