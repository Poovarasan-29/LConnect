import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import Follow from '../models/Follow.js';
import Report from '../models/Report.js';
import LearningEntry from '../models/LearningEntry.js';
import { AppError } from '../utils/AppError.js';
import { serializePublicComment, serializePublicPost } from '../serializers/socialSerializer.js';

const normalizeHashtags = (rawTags) => {
  if (!Array.isArray(rawTags)) return [];
  const cleaned = rawTags
    .map((tag) => String(tag || '').trim().replace(/^#+/, '').toLowerCase().replace(/[^a-z0-9_-]/g, ''))
    .filter((tag) => tag.length >= 2 && tag.length <= 30);
  return Array.from(new Set(cleaned)).slice(0, 8);
};

const getLikedPostIds = async (viewerId, postIds) => {
  if (!viewerId || postIds.length === 0) return new Set();
  const likes = await Like.find({ user: viewerId, post: { $in: postIds } }).select('post').lean();
  return new Set(likes.map((l) => String(l.post)));
};

export const createPost = async (userId, payload, { groupId = null } = {}) => {
  const post = await Post.create({
    user: userId,
    group: groupId,
    content: payload.content.trim(),
    postType: payload.postType || 'learning_update',
    externalUrl: (payload.externalUrl || '').trim(),
    hashtags: normalizeHashtags(payload.hashtags),
    isAnonymous: Boolean(payload.isAnonymous),
  });

  await post.populate('user', 'fullName avatar');
  return serializePublicPost(post, { viewerId: userId, isLiked: false });
};

export const createPostFromLearningEntry = async (userId, entryId, { isAnonymous = false } = {}) => {
  const entry = await LearningEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Learning entry not found.', 404, null, 'NOT_FOUND');
  }
  if (String(entry.user) !== String(userId)) {
    throw new AppError('You can only share your own learning entries.', 403, null, 'FORBIDDEN');
  }

  const lines = [`📘 ${entry.title}`, '', entry.description];
  if (entry.keyTakeaways) {
    lines.push('', `Key takeaways: ${entry.keyTakeaways}`);
  }
  const content = lines.join('\n').slice(0, 3000);
  const categoryTag = entry.category.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24);

  const post = await Post.create({
    user: userId,
    content,
    postType: 'learning_update',
    externalUrl: entry.referenceUrls?.[0] || '',
    hashtags: categoryTag ? [categoryTag] : [],
    isAnonymous: Boolean(isAnonymous),
  });

  entry.convertedPost = post._id;
  if (!isAnonymous) {
    entry.visibility = 'public';
  }
  await entry.save();

  await post.populate('user', 'fullName avatar');
  return serializePublicPost(post, { viewerId: userId, isLiked: false });
};

export const listFeedPosts = async (
  viewerId,
  { filter = 'latest', page = 1, limit = 10, hashtag = '', search = '', groupId = null }
) => {
  const query = { group: groupId || null };

  if (hashtag) {
    query.hashtags = hashtag.trim().replace(/^#+/, '').toLowerCase();
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.content = { $regex: escaped, $options: 'i' };
  }

  if (filter === 'following' && viewerId) {
    const followingDocs = await Follow.find({ follower: viewerId }).select('following').lean();
    const followingIds = followingDocs.map((f) => f.following);
    // CRITICAL PRIVACY RULE: Following feed MUST exclude anonymous posts so followers cannot deduce identity.
    query.user = { $in: followingIds };
    query.isAnonymous = false;
  }

  let sort = { createdAt: -1 };
  if (filter === 'popular') {
    sort = { likeCount: -1, commentCount: -1, createdAt: -1 };
  } else if (filter === 'for_you') {
    sort = { commentCount: -1, likeCount: -1, createdAt: -1 };
  }

  const skip = (page - 1) * limit;
  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('user', 'fullName avatar')
      .lean(),
    Post.countDocuments(query),
  ]);

  const likedIds = await getLikedPostIds(
    viewerId,
    posts.map((p) => p._id)
  );

  return {
    items: posts.map((post) =>
      serializePublicPost(post, {
        viewerId,
        isLiked: likedIds.has(String(post._id)),
      })
    ),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const listMyPosts = async (userId, { page = 1, limit = 10, anonymousOnly = false } = {}) => {
  const query = { user: userId };
  if (anonymousOnly) query.isAnonymous = true;

  const skip = (page - 1) * limit;
  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'fullName avatar')
      .lean(),
    Post.countDocuments(query),
  ]);

  const likedIds = await getLikedPostIds(
    userId,
    posts.map((p) => p._id)
  );

  return {
    items: posts.map((post) =>
      serializePublicPost(post, {
        viewerId: userId,
        isLiked: likedIds.has(String(post._id)),
      })
    ),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const getPostById = async (viewerId, postId) => {
  const post = await Post.findById(postId).populate('user', 'fullName avatar').lean();
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }
  const likedIds = await getLikedPostIds(viewerId, [post._id]);
  return serializePublicPost(post, { viewerId, isLiked: likedIds.has(String(post._id)) });
};

export const updatePost = async (userId, postId, payload) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }
  if (String(post.user) !== String(userId)) {
    throw new AppError('You can only edit your own posts.', 403, null, 'FORBIDDEN');
  }

  post.content = payload.content.trim();
  if (payload.postType) post.postType = payload.postType;
  if (payload.externalUrl !== undefined) post.externalUrl = (payload.externalUrl || '').trim();
  if (payload.hashtags !== undefined) post.hashtags = normalizeHashtags(payload.hashtags);

  await post.save();
  await post.populate('user', 'fullName avatar');
  const likedIds = await getLikedPostIds(userId, [post._id]);
  return serializePublicPost(post, { viewerId: userId, isLiked: likedIds.has(String(post._id)) });
};

export const deletePost = async (userId, postId) => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }
  if (String(post.user) !== String(userId)) {
    throw new AppError('You can only delete your own posts.', 403, null, 'FORBIDDEN');
  }

  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    Like.deleteMany({ post: post._id }),
    post.deleteOne(),
  ]);

  return { deletedId: String(post._id) };
};

export const togglePostLike = async (userId, postId) => {
  const post = await Post.findById(postId).select('_id user isAnonymous likeCount');
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }

  const existing = await Like.findOne({ user: userId, post: postId });
  if (existing) {
    await existing.deleteOne();
    const updated = await Post.findByIdAndUpdate(
      postId,
      { $inc: { likeCount: -1 } },
      { new: true }
    ).select('likeCount');
    if (updated && updated.likeCount < 0) {
      updated.likeCount = 0;
      await updated.save();
    }
    return {
      liked: false,
      likeCount: Math.max(0, updated?.likeCount ?? 0),
      postOwnerId: String(post.user),
    };
  }

  try {
    await Like.create({ user: userId, post: postId });
  } catch (error) {
    if (error.code === 11000) {
      return { liked: true, likeCount: post.likeCount, postOwnerId: String(post.user) };
    }
    throw error;
  }

  const updated = await Post.findByIdAndUpdate(
    postId,
    { $inc: { likeCount: 1 } },
    { new: true }
  ).select('likeCount');

  return {
    liked: true,
    likeCount: updated?.likeCount ?? post.likeCount + 1,
    postOwnerId: String(post.user),
  };
};

export const listPostComments = async (viewerId, postId, { page = 1, limit = 20 } = {}) => {
  const postExists = await Post.exists({ _id: postId });
  if (!postExists) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }

  const skip = (page - 1) * limit;
  const [comments, total] = await Promise.all([
    Comment.find({ post: postId })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'fullName avatar')
      .lean(),
    Comment.countDocuments({ post: postId }),
  ]);

  return {
    items: comments.map((comment) => serializePublicComment(comment, { viewerId })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const addCommentToPost = async (userId, postId, { content, isAnonymous = false, parentCommentId = null }) => {
  const post = await Post.findById(postId).select('_id user');
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }

  if (parentCommentId) {
    const parent = await Comment.findOne({ _id: parentCommentId, post: postId }).select('_id');
    if (!parent) {
      throw new AppError('Parent comment not found on this post.', 404, null, 'NOT_FOUND');
    }
  }

  const comment = await Comment.create({
    post: postId,
    user: userId,
    content: content.trim(),
    isAnonymous: Boolean(isAnonymous),
    parentComment: parentCommentId || null,
  });

  await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });
  await comment.populate('user', 'fullName avatar');

  return {
    comment: serializePublicComment(comment, { viewerId: userId }),
    postOwnerId: String(post.user),
  };
};

export const updateComment = async (userId, commentId, content) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found.', 404, null, 'NOT_FOUND');
  }
  if (String(comment.user) !== String(userId)) {
    throw new AppError('You can only edit your own comments.', 403, null, 'FORBIDDEN');
  }

  comment.content = content.trim();
  await comment.save();
  await comment.populate('user', 'fullName avatar');
  return serializePublicComment(comment, { viewerId: userId });
};

export const deleteComment = async (userId, commentId) => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found.', 404, null, 'NOT_FOUND');
  }
  if (String(comment.user) !== String(userId)) {
    throw new AppError('You can only delete your own comments.', 403, null, 'FORBIDDEN');
  }

  const postId = comment.post;
  await comment.deleteOne();
  const updated = await Post.findByIdAndUpdate(
    postId,
    { $inc: { commentCount: -1 } },
    { new: true }
  ).select('commentCount');
  if (updated && updated.commentCount < 0) {
    updated.commentCount = 0;
    await updated.save();
  }

  return { deletedId: String(commentId), postId: String(postId) };
};

export const reportPost = async (userId, postId, { category, reason = '' }) => {
  const post = await Post.exists({ _id: postId });
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }

  const existing = await Report.findOne({
    reporter: userId,
    targetType: 'post',
    targetId: postId,
    status: 'pending',
  });
  if (existing) {
    throw new AppError('You already have a pending report for this post.', 409, null, 'DUPLICATE_REPORT');
  }

  const report = await Report.create({
    reporter: userId,
    targetType: 'post',
    targetId: postId,
    category,
    reason: reason.trim(),
  });

  return { id: String(report._id), status: report.status };
};
