import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const { items, unreadCount, meta } = await listUserNotifications(req.user._id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });

  return sendSuccess(
    res,
    200,
    'Notifications loaded.',
    { notifications: items, unreadCount },
    meta
  );
});

export const markOneRead = asyncHandler(async (req, res) => {
  const result = await markNotificationRead(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Notification marked as read.', result);
});

export const markAllRead = asyncHandler(async (req, res) => {
  const result = await markAllNotificationsRead(req.user._id);
  return sendSuccess(res, 200, 'All notifications marked as read.', result);
});
