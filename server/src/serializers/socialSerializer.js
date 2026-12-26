import { ANONYMOUS_AUTHOR } from '../constants/index.js';
import { serializePublicAuthor } from './userSerializer.js';

const getRawId = (ref) => !ref ? null : String(typeof ref === 'object' && ref._id ? ref._id : ref);

export const serializePublicPost = (post, { viewerId = null, reactions = [], reactionSummary = {}, groupInfo = null } = {}) => {
  if (!post) return null;
  const ownerId = getRawId(post.user);
  const isOwner = Boolean(viewerId && ownerId === String(viewerId));
  const isAnonymous = Boolean(post.isAnonymous);
  return {
    id: String(post._id), content: post.content, postType: post.postType, externalUrl: post.externalUrl || '',
    hashtags: Array.isArray(post.hashtags) ? post.hashtags : [], isAnonymous,
    visibility: post.visibility || 'public',
    author: isAnonymous ? { ...ANONYMOUS_AUTHOR, name: 'Guest' } : serializePublicAuthor(post.user),
    group: groupInfo ? { id: String(groupInfo._id || groupInfo.id), name: groupInfo.name } : null,
    likeCount: post.likeCount || 0, reactionSummary, viewerReactions: reactions,
    isLiked: reactions.includes('like'), commentCount: post.commentCount || 0, isOwner,
    createdAt: post.createdAt, updatedAt: post.updatedAt,
  };
};

export const serializePublicComment = (comment, { viewerId = null, guestNumber = null } = {}) => {
  if (!comment) return null;
  const ownerId = getRawId(comment.user);
  const isOwner = Boolean(viewerId && ownerId === String(viewerId));
  const isAnonymous = Boolean(comment.isAnonymous);
  const guestName = guestNumber ? `Guest #${guestNumber}` : 'Guest';
  return {
    id: String(comment._id), postId: getRawId(comment.post), parentCommentId: getRawId(comment.parentComment),
    content: comment.content, isAnonymous, guestNumber,
    author: isAnonymous ? { ...ANONYMOUS_AUTHOR, name: guestName } : serializePublicAuthor(comment.user),
    isOwner, createdAt: comment.createdAt, updatedAt: comment.updatedAt,
  };
};
