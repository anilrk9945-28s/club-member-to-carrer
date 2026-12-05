import { Activity } from '../models/Activity.js';
import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const listMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user.id }).sort({
    createdTimestamp: -1,
  });
  res.json({ ok: true, data: { notifications } });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const notif = await Notification.findOne({ id });
  if (!notif) throw new AppError(404, 'Notification not found.');

  if (notif.userId !== req.user.id) {
    throw new AppError(403, 'You can only update your own notifications.');
  }

  notif.isRead = true;
  await notif.save();
  res.json({ ok: true, data: { notification: notif } });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ userId: req.user.id, isRead: false }, { isRead: true });
  res.json({ ok: true, data: { updated: true } });
});

export const clearReadNotifications = asyncHandler(async (req, res) => {
  await Notification.deleteMany({ userId: req.user.id, isRead: true });
  res.json({ ok: true, data: { cleared: true } });
});

export const listMyActivities = asyncHandler(async (req, res) => {
  const activities = await Activity.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json({ ok: true, data: { activities } });
});
