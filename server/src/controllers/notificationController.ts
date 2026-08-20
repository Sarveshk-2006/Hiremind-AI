import { Request, Response } from 'express';
import { Notification } from '../models/Notification';
import mongoose from 'mongoose';

// GET /api/notifications
export async function getMyNotifications(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  if (mongoose.connection.readyState !== 1) {
    res.status(200).json({
      success: true,
      data: { notifications: [], unreadCount: 0 },
    });
    return;
  }

  const notifications = await Notification.find({ userId: req.user.userId })
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({ userId: req.user.userId, isRead: false });

  res.status(200).json({
    success: true,
    data: {
      notifications: notifications.map((n) => n.toJSON()),
      unreadCount,
    },
  });
}

// PATCH /api/notifications/:id/read
export async function markAsRead(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ success: false, error: { code: 'DATABASE_OFFLINE', message: 'Database reconnecting' } });
    return;
  }

  const id = req.params.id as string;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ success: false, error: { code: 'INVALID_ID', message: 'Invalid notification ID' } });
    return;
  }

  const notif = await Notification.findOne({ _id: id, userId: req.user.userId });
  if (!notif) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Notification not found' } });
    return;
  }

  notif.isRead = true;
  await notif.save();

  res.status(200).json({
    success: true,
    data: { notification: notif.toJSON() },
  });
}

// PATCH /api/notifications/read-all
export async function markAllAsRead(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
    return;
  }

  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({ success: false, error: { code: 'DATABASE_OFFLINE', message: 'Database reconnecting' } });
    return;
  }

  await Notification.updateMany({ userId: req.user.userId, isRead: false }, { isRead: true });

  res.status(200).json({
    success: true,
    data: { message: 'All notifications marked as read' },
  });
}
