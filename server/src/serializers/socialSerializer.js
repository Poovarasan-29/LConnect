import { ANONYMOUS_AUTHOR } from '../constants/index.js';
import { serializePublicAuthor } from './userSerializer.js';

const getRawId = (ref) => {
  if (!ref) return null;
  if (typeof ref === 'object' && ref._id) return String(ref._id);
  return String(ref);
};

/**
 * PUBLIC post DTO.
 * Strictly guarantees anonymous posts NEVER reveal author id, email, or profile link.
 */
export const serializePublicPost = (post, { viewerId = null, isLiked = false, groupInfo = null } = {}) => {
  if (!post) return null;

  const ownerId = getRawId(post.user);
  const isOwner = Boolean(viewerId && ownerId && String(viewerId) === ownerId);
  const isAnonymous = Boolean(post.isAnonymous);

  const author = isAnonymous
    ? { name: ANONYMOUS_AUTHOR.name, avatar: ANONYMOUS_AUTHOR.avatar }
    : serializePublicAuthor(post.user, false);

  return {
    id: String(post._id),
    content: post.content,
    postType: post.postType,
    externalUrl: post.externalUrl || '',
    hashtags: Array.isArray(post.hashtags) ? post.hashtags : [],
    isAnonymous,
    author,
    group: groupInfo
      ? {
          id: String(groupInfo._id || groupInfo.id),
          name: groupInfo.name,
        }
      : post.group && typeof post.group === 'object' && post.group.name
        ? {
            id: String(post.group._id),
            name: post.group.name,
          }
        : null,
    likeCount: post.likeCount || 0,
    commentCount: post.commentCount || 0,
    isLiked: Boolean(isLiked),
    isOwner,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
};

/**
 * PUBLIC comment DTO.
 * Strictly guarantees anonymous comments NEVER reveal author id, email, or profile link.
 */
export const serializePublicComment = (comment, { viewerId = null } = {}) => {
  if (!comment) return null;

  const ownerId = getRawId(comment.user);
  const isOwner = Boolean(viewerId && ownerId && String(viewerId) === ownerId);
  const isAnonymous = Boolean(comment.isAnonymous);

  const author = isAnonymous
    ? { name: ANONYMOUS_AUTHOR.name, avatar: ANONYMOUS_AUTHOR.avatar }
    : serializePublicAuthor(comment.user, false);

  return {
    id: String(comment._id),
    postId: getRawId(comment.post),
    parentCommentId: comment.parentComment ? getRawId(comment.parentComment) : null,
    content: comment.content,
    isAnonymous,
    author,
    isOwner,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
};
