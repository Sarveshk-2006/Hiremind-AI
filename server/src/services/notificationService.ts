import { Notification, NotificationType } from '../models/Notification';
import mongoose from 'mongoose';
import { logger } from '../utils/logger';

export async function createNotification(params: {
  userId: string | mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}) {
  try {
    const notif = await Notification.create({
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type,
      link: params.link || '',
      isRead: false,
    });
    return notif;
  } catch (err) {
    logger.warn(`[NOTIFICATION SERVICE ERROR] ${(err as Error).message}`);
    return null;
  }
}
