import User from '../models/User.js';
import Follow from '../models/Follow.js';
import Post from '../models/Post.js';
import LearningEntry from '../models/LearningEntry.js';
import { ACCOUNT_STATUS, ROLES } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';
import { normalizeVisibility, serializePublicUser } from '../serializers/userSerializer.js';
import { serializePublicLearningEntry } from '../serializers/learningSerializer.js';
import { serializePosts } from './postService.js';
import { computeLearningStats } from '../utils/learningStats.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The signed-in learner is never listed among the discoverable learners.
export const searchUsers = async (viewerId, { search = '', page = 1, limit = 12 } = {}) => {
  const filter = { role: ROLES.USER, status: ACCOUNT_STATUS.ACTIVE, _id: { $ne: viewerId } };
  if (search.trim()) {
    const rx = { $regex: escapeRegex(search.trim()), $options: 'i' };
    filter.$or = [{ fullName: rx }, { email: rx }, { skills: rx }, { interests: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('fullName avatar bio skills interests createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((user) => user._id);
  const [viewerFollows, followerCounts, followingCounts] = userIds.length
    ? await Promise.all([
      Follow.find({ follower: viewerId, following: { $in: userIds } }).select('following').lean(),
      Follow.aggregate([
        { $match: { following: { $in: userIds } } },
        { $group: { _id: '$following', count: { $sum: 1 } } },
      ]),
      Follow.aggregate([
        { $match: { follower: { $in: userIds } } },
        { $group: { _id: '$follower', count: { $sum: 1 } } },
      ]),
    ])
    : [[], [], []];
  const followingSet = new Set(viewerFollows.map((follow) => String(follow.following)));
  const followersByUser = new Map(followerCounts.map((item) => [String(item._id), item.count]));
  const followingByUser = new Map(followingCounts.map((item) => [String(item._id), item.count]));

  return {
    items: users.map((user) => {
      const id = String(user._id);
      return {
        ...serializePublicUser(user),
        isFollowing: followingSet.has(id),
        followersCount: followersByUser.get(id) || 0,
        followingCount: followingByUser.get(id) || 0,
        isSelf: false,
      };
    }),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

const accessFor = async (viewerId, user) => {
  const isSelf = String(viewerId) === String(user._id);
  const [viewerFollows, targetFollows] = isSelf
    ? [true, true]
    : await Promise.all([
      Follow.exists({ follower: viewerId, following: user._id }),
      Follow.exists({ follower: user._id, following: viewerId }),
    ]);

  // Trust is directional: "only I follow" means the profile owner follows the viewer.
  const trusted = Boolean(targetFollows);
  const allow = (mode) => isSelf || mode === 'everyone' || (mode === 'trusted' && trusted);

  return {
    isSelf,
    isFollowing: Boolean(viewerFollows),
    trusted,
    profileAllowed: allow(normalizeVisibility(user.profileVisibility)),
    connectionsAllowed: allow(normalizeVisibility(user.connectionsVisibility)),
  };
};

export const getPublicUserProfile = async (viewerId, targetUserId) => {
  const user = await User.findById(targetUserId)
    .select('fullName avatar bio skills interests githubUrl linkedinUrl createdAt status profileVisibility connectionsVisibility')
    .lean();
  if (!user || user.status === ACCOUNT_STATUS.BLOCKED) throw new AppError('User profile not found.', 404, null, 'NOT_FOUND');

  const access = await accessFor(viewerId, user);
  const [followersCount, followingCount] = await Promise.all([
    Follow.countDocuments({ following: targetUserId }),
    Follow.countDocuments({ follower: targetUserId }),
  ]);

  if (!access.profileAllowed) {
    return {
      user: { id: String(user._id), fullName: user.fullName, name: user.fullName, avatar: user.avatar },
      stats: { followersCount, followingCount },
      ...access,
      isPrivate: true,
      publicPosts: [],
      publicLearningEntries: [],
    };
  }

  const postQuery = { user: targetUserId, isAnonymous: false, group: null };
  const learningQuery = { user: targetUserId };
  if (!access.isSelf) {
    const hasConnection = access.isFollowing || access.trusted;
    postQuery.visibility = hasConnection ? { $in: ['public', 'connections'] } : 'public';
    learningQuery.visibility = hasConnection ? { $in: ['public', 'connections'] } : 'public';
  }

  const [posts, entries] = await Promise.all([
    Post.find(postQuery).sort({ createdAt: -1 }).limit(20).populate('user', 'fullName avatar').lean(),
    LearningEntry.find(learningQuery).sort({ learningDate: -1 }).limit(20).lean(),
  ]);
  const stats = computeLearningStats(entries);

  return {
    user: {
      ...serializePublicUser(user),
      ...(access.isSelf
        ? {
          profileVisibility: normalizeVisibility(user.profileVisibility),
          connectionsVisibility: normalizeVisibility(user.connectionsVisibility),
        }
        : {}),
    },
    stats: {
      followersCount,
      followingCount,
      publicPostsCount: posts.length,
      publicLearningDays: stats.totalLearningDays,
      publicCurrentStreak: stats.currentStreak,
      publicTotalHours: stats.totalHours,
    },
    ...access,
    isPrivate: false,
    publicPosts: await serializePosts(posts, viewerId),
    publicLearningEntries: entries.map(serializePublicLearningEntry).filter(Boolean),
  };
};

export const updateOwnProfile = async (userId, payload) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError('User not found.', 404);

  if (payload.fullName !== undefined) user.fullName = payload.fullName.trim();
  ['bio', 'githubUrl', 'linkedinUrl'].forEach((key) => {
    if (payload[key] !== undefined) user[key] = (payload[key] || '').trim();
  });
  ['skills', 'interests'].forEach((key) => {
    if (Array.isArray(payload[key])) {
      user[key] = [...new Set(payload[key].map((v) => String(v).trim()).filter(Boolean))].slice(0, 20);
    }
  });
  if (payload.avatar) user.avatar = payload.avatar;
  if (payload.profileVisibility) user.profileVisibility = normalizeVisibility(payload.profileVisibility);
  if (payload.connectionsVisibility) user.connectionsVisibility = normalizeVisibility(payload.connectionsVisibility);

  await user.save();
  return user;
};

export const followUser = async (followerId, targetUserId) => {
  if (String(followerId) === String(targetUserId)) throw new AppError('You cannot follow yourself.', 400);
  if (!await User.exists({ _id: targetUserId, status: ACCOUNT_STATUS.ACTIVE })) throw new AppError('User not found.', 404);
  try {
    await Follow.create({ follower: followerId, following: targetUserId });
  } catch (error) {
    if (error.code === 11000) throw new AppError('You are already following this learner.', 409);
    throw error;
  }
  return { following: true, followersCount: await Follow.countDocuments({ following: targetUserId }) };
};

export const unfollowUser = async (followerId, targetUserId) => {
  if (!await Follow.findOneAndDelete({ follower: followerId, following: targetUserId })) {
    throw new AppError('You are not following this learner.', 404);
  }
  return { following: false, followersCount: await Follow.countDocuments({ following: targetUserId }) };
};

const listConnections = async (viewerId, targetUserId, kind, { page = 1, limit = 20 } = {}) => {
  const target = await User.findById(targetUserId).select('profileVisibility connectionsVisibility');
  if (!target) throw new AppError('Profile not found.', 404);

  const access = await accessFor(viewerId, target);
  if (!access.connectionsAllowed) {
    throw new AppError('This learner keeps their connections private.', 403, null, 'PRIVATE_CONNECTIONS');
  }

  const filter = kind === 'followers' ? { following: targetUserId } : { follower: targetUserId };
  const field = kind === 'followers' ? 'follower' : 'following';
  const [docs, total] = await Promise.all([
    Follow.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate(field, 'fullName avatar bio').lean(),
    Follow.countDocuments(filter),
  ]);

  const users = docs.map((document) => document[field]).filter(Boolean);
  const userIds = users.map((user) => user._id);
  const [viewerFollows, followerCounts, followingCounts] = userIds.length
    ? await Promise.all([
      Follow.find({ follower: viewerId, following: { $in: userIds } }).select('following').lean(),
      Follow.aggregate([
        { $match: { following: { $in: userIds } } },
        { $group: { _id: '$following', count: { $sum: 1 } } },
      ]),
      Follow.aggregate([
        { $match: { follower: { $in: userIds } } },
        { $group: { _id: '$follower', count: { $sum: 1 } } },
      ]),
    ])
    : [[], [], []];
  const followedIds = new Set(viewerFollows.map((follow) => String(follow.following)));
  const followersByUser = new Map(followerCounts.map((item) => [String(item._id), item.count]));
  const followingByUser = new Map(followingCounts.map((item) => [String(item._id), item.count]));

  return {
    items: users.map((user) => {
      const id = String(user._id);
      return {
        ...serializePublicUser(user),
        isSelf: id === String(viewerId),
        isFollowing: followedIds.has(id),
        followersCount: followersByUser.get(id) || 0,
        followingCount: followingByUser.get(id) || 0,
      };
    }),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const listFollowers = (viewerId, targetId, opts) => listConnections(viewerId, targetId, 'followers', opts);
export const listFollowing = (viewerId, targetId, opts) => listConnections(viewerId, targetId, 'following', opts);
