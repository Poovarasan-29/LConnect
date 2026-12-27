import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import Follow from '../models/Follow.js';
import Report from '../models/Report.js';
import LearningEntry from '../models/LearningEntry.js';
import { AppError } from '../utils/AppError.js';
import { ANONYMOUS_AUTHOR } from '../constants/index.js';
import { serializePublicAuthor } from '../serializers/userSerializer.js';
import { serializePublicComment, serializePublicPost } from '../serializers/socialSerializer.js';

const normalizeHashtags = (tags) => Array.from(new Set((Array.isArray(tags) ? tags : [])
  .map((tag) => String(tag || '').trim().replace(/^#+/, '').toLowerCase().replace(/[^a-z0-9_-]/g, ''))
  .filter((tag) => tag.length >= 2 && tag.length <= 30))).slice(0, 8);

const getReactionData = async (viewerId, postIds) => {
  if (!postIds.length) return { mine: new Map(), summaries: new Map() };
  const [all, mine] = await Promise.all([
    Like.aggregate([{ $match: { post: { $in: postIds } } }, { $group: { _id: { post: '$post', reaction: '$reaction' }, count: { $sum: 1 } } }]),
    viewerId ? Like.find({ user: viewerId, post: { $in: postIds } }).select('post reaction').lean() : [],
  ]);
  const mineMap = new Map();
  mine.forEach((item) => mineMap.set(String(item.post), [...(mineMap.get(String(item.post)) || []), item.reaction || 'like']));
  const summaries = new Map();
  all.forEach((item) => { const id = String(item._id.post); summaries.set(id, { ...(summaries.get(id) || {}), [item._id.reaction || 'like']: item.count }); });
  return { mine: mineMap, summaries };
};

export const serializePosts = async (posts, viewerId) => {
  const { mine, summaries } = await getReactionData(viewerId, posts.map((p) => p._id));
  return posts.map((post) => serializePublicPost(post, { viewerId, reactions: mine.get(String(post._id)) || [], reactionSummary: summaries.get(String(post._id)) || {} }));
};

export const createPost = async (userId, payload, { groupId = null } = {}) => {
  const visibility = ['private', 'connections'].includes(payload.visibility) ? payload.visibility : 'public';
  const post = await Post.create({ user: userId, group: groupId, content: payload.content.trim(), postType: payload.postType || 'learning_update', externalUrl: '', hashtags: normalizeHashtags(payload.hashtags), isAnonymous: Boolean(payload.isAnonymous), visibility });
  await post.populate('user', 'fullName avatar');
  return serializePublicPost(post, { viewerId: userId });
};

export const createPostFromLearningEntry = async (userId, entryId, { isAnonymous = false } = {}) => {
  const entry = await LearningEntry.findById(entryId);
  if (!entry) throw new AppError('Learning entry not found.', 404, null, 'NOT_FOUND');
  if (String(entry.user) !== String(userId)) throw new AppError('You can only share your own learning entries.', 403, null, 'FORBIDDEN');
  const lines = [`📘 ${entry.title}`, '', entry.description];
  if (entry.keyTakeaways) lines.push('', `Key takeaways: ${entry.keyTakeaways}`);
  const post = await Post.create({ user: userId, content: lines.join('\n').slice(0, 3000), postType: 'learning_update', externalUrl: entry.referenceUrls?.[0] || '', hashtags: [entry.category.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24)].filter(Boolean), isAnonymous, visibility: 'public' });
  entry.convertedPost = post._id; if (!isAnonymous) entry.visibility = 'public'; await entry.save();
  await post.populate('user', 'fullName avatar');
  return serializePublicPost(post, { viewerId: userId });
};

export const listFeedPosts = async (viewerId, { filter = 'latest', page = 1, limit = 10, hashtag = '', search = '', groupId = null }) => {
  const connections = await Follow.find({ $or: [{ follower: viewerId }, { following: viewerId }] }).select('follower following').lean();
  const connectionIds = [...new Set(connections.flatMap((item) => [String(item.follower), String(item.following)]).filter((id) => id !== String(viewerId)))];
  const query = { group: groupId || null, $or: [{ visibility: 'public' }, { visibility: 'connections', user: { $in: connectionIds } }, { user: viewerId }] };
  if (hashtag) query.hashtags = hashtag.trim().replace(/^#+/, '').toLowerCase();
  if (search) query.content = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (filter === 'following') {
    const docs = await Follow.find({ follower: viewerId }).select('following').lean();
    query.user = { $in: docs.map((f) => f.following) }; query.isAnonymous = false; query.visibility = 'public'; delete query.$or;
  }
  const sort = filter === 'popular' ? { likeCount: -1, commentCount: -1, createdAt: -1 } : filter === 'for_you' ? { commentCount: -1, likeCount: -1, createdAt: -1 } : { createdAt: -1 };
  const [posts, total] = await Promise.all([Post.find(query).sort(sort).skip((page - 1) * limit).limit(limit).populate('user', 'fullName avatar').lean(), Post.countDocuments(query)]);
  return { items: await serializePosts(posts, viewerId), meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};

export const listMyPosts = async (userId, { page = 1, limit = 10, anonymousOnly = false } = {}) => {
  const query = { user: userId }; if (anonymousOnly) query.isAnonymous = true;
  const [posts, total] = await Promise.all([Post.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('user', 'fullName avatar').lean(), Post.countDocuments(query)]);
  return { items: await serializePosts(posts, userId), meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};

export const getPostById = async (viewerId, postId) => {
  const post = await Post.findById(postId).populate('user', 'fullName avatar').lean();
  if (!post) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  const ownerId = post.user?._id || post.user;
  const isOwner = String(ownerId) === String(viewerId);
  const canViewConnections = post.visibility === 'connections' && await Follow.exists({
    $or: [
      { follower: viewerId, following: ownerId },
      { follower: ownerId, following: viewerId },
    ],
  });
  if ((post.visibility === 'private' && !isOwner) || (post.visibility === 'connections' && !isOwner && !canViewConnections)) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }
  return (await serializePosts([post], viewerId))[0];
};

export const updatePost = async (userId, postId, payload) => {
  const post = await Post.findById(postId); if (!post) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  if (String(post.user) !== String(userId)) throw new AppError('You can only edit your own posts.', 403, null, 'FORBIDDEN');
  post.content = payload.content.trim(); if (payload.postType) post.postType = payload.postType;
  if (payload.externalUrl !== undefined) post.externalUrl = (payload.externalUrl || '').trim();
  if (payload.hashtags !== undefined) post.hashtags = normalizeHashtags(payload.hashtags);
  if (payload.isAnonymous !== undefined) post.isAnonymous = Boolean(payload.isAnonymous);
  if (payload.visibility) post.visibility = payload.visibility;
  await post.save(); await post.populate('user', 'fullName avatar'); return (await serializePosts([post], userId))[0];
};

export const deletePost = async (userId, postId) => {
  const post = await Post.findById(postId); if (!post) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  if (String(post.user) !== String(userId)) throw new AppError('You can only delete your own posts.', 403, null, 'FORBIDDEN');
  await Promise.all([Comment.deleteMany({ post: post._id }), Like.deleteMany({ post: post._id }), post.deleteOne()]); return { deletedId: String(post._id) };
};

export const togglePostLike = async (userId, postId, reaction = 'like', { isAnonymous = false } = {}) => {
  const post = await Post.findById(postId).select('_id user likeCount visibility'); if (!post) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  const existing = await Like.findOne({ user: userId, post: postId, reaction });
  if (existing) await existing.deleteOne(); else { try { await Like.create({ user: userId, post: postId, reaction, isAnonymous: Boolean(isAnonymous) }); } catch (e) { if (e.code !== 11000) throw e; } }
  const [count, reactions, grouped] = await Promise.all([Like.countDocuments({ post: postId }), Like.find({ user: userId, post: postId }).select('reaction').lean(), Like.aggregate([{ $match: { post: post._id } }, { $group: { _id: '$reaction', count: { $sum: 1 } } }])]);
  post.likeCount = count; await post.save();
  return { liked: !existing, reaction, likeCount: count, viewerReactions: reactions.map((r) => r.reaction), reactionSummary: Object.fromEntries(grouped.map((g) => [g._id, g.count])), postOwnerId: String(post.user) };
};

// Lists who reacted. Masked reactions never expose the learner identity to anyone but the owner.
export const listPostReactions = async (viewerId, postId, { reaction = '' } = {}) => {
  if (!await Post.exists({ _id: postId })) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  const filter = { post: postId }; if (reaction) filter.reaction = reaction;
  const [docs, grouped] = await Promise.all([
    Like.find(filter).sort({ createdAt: -1 }).limit(100).populate('user', 'fullName avatar').lean(),
    Like.aggregate([
      { $match: { post: new Like.base.Types.ObjectId(postId) } },
      { $group: { _id: '$reaction', count: { $sum: 1 } } },
    ]),
  ]);
  const summary = Object.fromEntries(grouped.map((item) => [item._id || 'like', item.count]));
  return {
    items: docs.map((d) => {
      const isSelf = String(d.user?._id || d.user) === String(viewerId);
      return {
        id: String(d._id), reaction: d.reaction || 'like', isAnonymous: Boolean(d.isAnonymous), isOwner: isSelf,
        user: d.isAnonymous && !isSelf ? { ...ANONYMOUS_AUTHOR } : serializePublicAuthor(d.user),
      };
    }),
    summary,
  };
};

const guestMapFor = (comments) => { const ids = []; comments.forEach((c) => { const id = String(c.user?._id || c.user); if (c.isAnonymous && !ids.includes(id)) ids.push(id); }); return new Map(ids.map((id, i) => [id, i + 1])); };

// Guest numbers stay stable per learner per post, so repeat masked comments keep the same label.
const guestMapForPost = async (postId) => guestMapFor(await Comment.find({ post: postId, isAnonymous: true }).sort({ createdAt: 1 }).select('user isAnonymous').lean());

export const listPostComments = async (viewerId, postId, { page = 1, limit = 50 } = {}) => {
  if (!await Post.exists({ _id: postId })) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  const [comments, total, guests] = await Promise.all([Comment.find({ post: postId }).sort({ createdAt: 1 }).skip((page - 1) * limit).limit(limit).populate('user', 'fullName avatar').lean(), Comment.countDocuments({ post: postId }), guestMapForPost(postId)]);
  return { items: comments.map((c) => serializePublicComment(c, { viewerId, guestNumber: c.isAnonymous ? guests.get(String(c.user?._id || c.user)) : null })), meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
};

export const addCommentToPost = async (userId, postId, { content, isAnonymous = false, parentCommentId = null }) => {
  const post = await Post.findById(postId).select('_id user'); if (!post) throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  if (parentCommentId && !await Comment.exists({ _id: parentCommentId, post: postId })) throw new AppError('Parent comment not found on this post.', 404, null, 'NOT_FOUND');
  const comment = await Comment.create({ post: postId, user: userId, content: content.trim(), isAnonymous, parentComment: parentCommentId || null });
  await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } }); await comment.populate('user', 'fullName avatar');
  const guests = await guestMapForPost(postId);
  return { comment: serializePublicComment(comment, { viewerId: userId, guestNumber: isAnonymous ? guests.get(String(userId)) : null }), postOwnerId: String(post.user) };
};

export const updateComment = async (userId, commentId, content) => { const c = await Comment.findById(commentId); if (!c) throw new AppError('Comment not found.', 404); if (String(c.user) !== String(userId)) throw new AppError('You can only edit your own comments.', 403); c.content = content.trim(); await c.save(); await c.populate('user', 'fullName avatar'); const guests = c.isAnonymous ? await guestMapForPost(c.post) : null; return serializePublicComment(c, { viewerId: userId, guestNumber: guests ? guests.get(String(userId)) : null }); };
export const deleteComment = async (userId, commentId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) throw new AppError('Comment not found.', 404);
  if (String(comment.user) !== String(userId)) throw new AppError('You can only delete your own comments.', 403);

  const ids = [comment._id];
  let parents = [comment._id];
  while (parents.length) {
    const children = await Comment.find({ parentComment: { $in: parents } }).select('_id').lean();
    parents = children.map((child) => child._id);
    ids.push(...parents);
  }

  await Comment.deleteMany({ _id: { $in: ids } });
  await Post.findByIdAndUpdate(comment.post, { $inc: { commentCount: -ids.length } });
  return { deletedId: String(commentId), postId: String(comment.post), deletedCount: ids.length };
};
export const reportPost = async (userId, postId, { category, reason = '' }) => { if (!await Post.exists({ _id: postId })) throw new AppError('Post not found.', 404); if (await Report.exists({ reporter: userId, targetType: 'post', targetId: postId, status: 'pending' })) throw new AppError('You already have a pending report for this post.', 409); const report = await Report.create({ reporter: userId, targetType: 'post', targetId: postId, category, reason: reason.trim() }); return { id: String(report._id), status: report.status }; };
