import { ANONYMOUS_AUTHOR } from '../constants/index.js';

/**
 * Privacy-safe notification DTO.
 * Anonymous actors are strictly masked as Guest without any ID.
 */
export const serializeNotification = (notification) => {
  if (!notification) return null;

  const isAnon = Boolean(notification.isAnonymousActor);
  const actorObj = notification.actor && typeof notification.actor === 'object' ? notification.actor : null;

  return {
    id: String(notification._id),
    type: notification.type,
    entityType: notification.entityType,
    entityId: String(notification.entityId),
    commentId: notification.commentId ? String(notification.commentId) : null,
    message: notification.message,
    isAnonymousActor: isAnon,
    actor: isAnon
      ? { name: ANONYMOUS_AUTHOR.name, avatar: ANONYMOUS_AUTHOR.avatar }
      : actorObj
        ? { id: String(actorObj._id), name: actorObj.fullName, avatar: actorObj.avatar }
        : null,
    isRead: Boolean(notification.isRead),
    createdAt: notification.createdAt,
  };
};
