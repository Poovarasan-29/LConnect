import Notification from '../models/Notification.js';
import { AppError } from '../utils/AppError.js';
import { serializeNotification } from '../serializers/notificationSerializer.js';

export const createNotification = async ({
  recipientId,
  actorId = null,
  isAnonymousActor = false,
  type,
  entityType,
  entityId,
  commentId = null,
  message,
}) => {
  if (!recipientId) return null;
  if (actorId && String(recipientId) === String(actorId)) {
    return null;
  }

  try {
    return await Notification.create({
      recipient: recipientId,
      // Do NOT even populate actor in DB reference when masked for non-admin notifications.
      actor: isAnonymousActor ? null : actorId,
      isAnonymousActor: Boolean(isAnonymousActor),
      type,
      entityType,
      entityId,
      commentId,
      message,
    });
  } catch (error) {
    console.error(`[Notification] Failed to create ${type}: ${error.message}`);
    return null;
  }
};

export const listUserNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actor', 'fullName avatar')
      .lean(),
    Notification.countDocuments({ recipient: userId }),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return {
    items: items.map(serializeNotification),
    unreadCount,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const markNotificationRead = async (userId, notificationId) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!updated) {
    throw new AppError('Notification not found.', 404, null, 'NOT_FOUND');
  }

  const unreadCount = await Notification.countDocuments({ recipient: userId, isRead: false });
  return { id: String(updated._id), isRead: true, unreadCount };
};

export const markAllNotificationsRead = async (userId) => {
  await Notification.updateMany({ recipient: userId, isRead: false }, { $set: { isRead: true } });
  return { unreadCount: 0 };
};
