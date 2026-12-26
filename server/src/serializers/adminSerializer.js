import { ANONYMOUS_AUTHOR } from '../constants/index.js';

export const serializeAdminPost = (post, { revealAuthor = false } = {}) => {
  if (!post) return null;

  const isAnon = Boolean(post.isAnonymous);
  const authorObj = post.user && typeof post.user === 'object' ? post.user : null;

  // Anonymous post authors stay masked in list views until an admin triggers the audited reveal endpoint.
  const author =
    isAnon && !revealAuthor
      ? { name: ANONYMOUS_AUTHOR.name, avatar: ANONYMOUS_AUTHOR.avatar, isRevealed: false }
      : authorObj
        ? {
            id: String(authorObj._id),
            fullName: authorObj.fullName,
            email: authorObj.email,
            status: authorObj.status,
            avatar: authorObj.avatar,
            isRevealed: true,
          }
        : { name: 'Deleted User', isRevealed: true };

  return {
    id: String(post._id),
    content: post.content,
    postType: post.postType,
    externalUrl: post.externalUrl || '',
    isAnonymous: isAnon,
    likeCount: post.likeCount || 0,
    commentCount: post.commentCount || 0,
    author,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

export const serializeAdminComment = (comment, { revealAuthor = false } = {}) => {
  if (!comment) return null;

  const isAnon = Boolean(comment.isAnonymous);
  const authorObj = comment.user && typeof comment.user === 'object' ? comment.user : null;

  const author =
    isAnon && !revealAuthor
      ? { name: ANONYMOUS_AUTHOR.name, avatar: ANONYMOUS_AUTHOR.avatar, isRevealed: false }
      : authorObj
        ? {
            id: String(authorObj._id),
            fullName: authorObj.fullName,
            email: authorObj.email,
            status: authorObj.status,
            avatar: authorObj.avatar,
            isRevealed: true,
          }
        : { name: 'Deleted User', isRevealed: true };

  return {
    id: String(comment._id),
    postId: comment.post ? String(comment.post._id || comment.post) : null,
    content: comment.content,
    isAnonymous: isAnon,
    author,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
};

export const serializeAuditLog = (log) => ({
  id: String(log._id),
  action: log.action,
  targetType: log.targetType,
  targetId: log.targetId,
  reason: log.reason || '',
  metadata: log.metadata || {},
  admin: log.admin && typeof log.admin === 'object'
    ? {
        id: String(log.admin._id),
        fullName: log.admin.fullName,
        email: log.admin.email,
      }
    : null,
  createdAt: log.createdAt,
});
