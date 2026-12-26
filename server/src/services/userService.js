import User from '../models/User.js';
import Follow from '../models/Follow.js';
import Post from '../models/Post.js';
import LearningEntry from '../models/LearningEntry.js';
import { ACCOUNT_STATUS, ROLES } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';
import { serializePublicUser } from '../serializers/userSerializer.js';
import { serializePublicPost } from '../serializers/socialSerializer.js';
import { serializePublicLearningEntry } from '../serializers/learningSerializer.js';
import { computeLearningStats } from '../utils/learningStats.js';

export const searchUsers = async (viewerId, { search = '', page = 1, limit = 12 } = {}) => {
  const filter = { role: ROLES.USER, status: ACCOUNT_STATUS.ACTIVE };

  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { fullName: { $regex: escaped, $options: 'i' } },
      { skills: { $regex: escaped, $options: 'i' } },
      { interests: { $regex: escaped, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select('fullName avatar bio skills interests githubUrl linkedinUrl createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const follows = viewerId
    ? await Follow.find({ follower: viewerId, following: { $in: userIds } }).select('following').lean()
    : [];
  const followingSet = new Set(follows.map((f) => String(f.following)));

  return {
    items: users.map((u) => ({
      ...serializePublicUser(u),
      isFollowing: followingSet.has(String(u._id)),
      isSelf: viewerId ? String(viewerId) === String(u._id) : false,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const getPublicUserProfile = async (viewerId, targetUserId) => {
  const user = await User.findById(targetUserId)
    .select('fullName avatar bio skills interests githubUrl linkedinUrl createdAt status')
    .lean();

  if (!user || user.status === ACCOUNT_STATUS.BLOCKED) {
    throw new AppError('User profile not found.', 404, null, 'NOT_FOUND');
  }

  // Strictly EXCLUDE anonymous posts and private learning entries from public profiles!
  const [
    publicPosts,
    publicLearningEntries,
    followersCount,
    followingCount,
    isFollowingDoc,
  ] = await Promise.all([
    Post.find({ user: targetUserId, isAnonymous: false, group: null })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('user', 'fullName avatar')
      .lean(),
    LearningEntry.find({ user: targetUserId, visibility: 'public' })
      .sort({ learningDate: -1, createdAt: -1 })
      .limit(20)
      .lean(),
    Follow.countDocuments({ following: targetUserId }),
    Follow.countDocuments({ follower: targetUserId }),
    viewerId ? Follow.exists({ follower: viewerId, following: targetUserId }) : null,
  ]);

  const publicLearningStats = computeLearningStats(publicLearningEntries);

  return {
    user: serializePublicUser(user),
    stats: {
      followersCount,
      followingCount,
      publicPostsCount: publicPosts.length,
      publicLearningDays: publicLearningStats.totalLearningDays,
      publicCurrentStreak: publicLearningStats.currentStreak,
      publicTotalHours: publicLearningStats.totalHours,
    },
    isFollowing: Boolean(isFollowingDoc),
    isSelf: viewerId ? String(viewerId) === String(targetUserId) : false,
    publicPosts: publicPosts.map((p) => serializePublicPost(p, { viewerId })),
    publicLearningEntries: publicLearningEntries.map(serializePublicLearningEntry).filter(Boolean),
  };
};

export const updateOwnProfile = async (userId, payload) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404, null, 'NOT_FOUND');
  }

  user.fullName = payload.fullName.trim();
  if (payload.bio !== undefined) user.bio = payload.bio.trim();
  if (Array.isArray(payload.skills)) {
    user.skills = Array.from(new Set(payload.skills.map((s) => String(s).trim()).filter(Boolean))).slice(0, 20);
  }
  if (Array.isArray(payload.interests)) {
    user.interests = Array.from(new Set(payload.interests.map((s) => String(s).trim()).filter(Boolean))).slice(0, 20);
  }
  if (payload.githubUrl !== undefined) user.githubUrl = (payload.githubUrl || '').trim();
  if (payload.linkedinUrl !== undefined) user.linkedinUrl = (payload.linkedinUrl || '').trim();
  if (payload.avatar) user.avatar = payload.avatar;

  await user.save();
  return user;
};

export const followUser = async (followerId, targetUserId) => {
  if (String(followerId) === String(targetUserId)) {
    throw new AppError('You cannot follow yourself.', 400, null, 'SELF_FOLLOW');
  }

  const target = await User.findById(targetUserId).select('_id status');
  if (!target || target.status !== ACCOUNT_STATUS.ACTIVE) {
    throw new AppError('User not found or unavailable to follow.', 404, null, 'NOT_FOUND');
  }

  try {
    await Follow.create({ follower: followerId, following: targetUserId });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('You are already following this learner.', 409, null, 'ALREADY_FOLLOWING');
    }
    throw error;
  }

  const followersCount = await Follow.countDocuments({ following: targetUserId });
  return { following: true, followersCount };
};

export const unfollowUser = async (followerId, targetUserId) => {
  const deleted = await Follow.findOneAndDelete({ follower: followerId, following: targetUserId });
  if (!deleted) {
    throw new AppError('You are not following this learner.', 404, null, 'NOT_FOLLOWING');
  }

  const followersCount = await Follow.countDocuments({ following: targetUserId });
  return { following: false, followersCount };
};

export const listFollowers = async (targetUserId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Follow.find({ following: targetUserId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('follower', 'fullName avatar bio')
      .lean(),
    Follow.countDocuments({ following: targetUserId }),
  ]);

  return {
    items: docs.map((d) => serializePublicUser(d.follower)).filter(Boolean),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const listFollowing = async (targetUserId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Follow.find({ follower: targetUserId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('following', 'fullName avatar bio')
      .lean(),
    Follow.countDocuments({ follower: targetUserId }),
  ]);

  return {
    items: docs.map((d) => serializePublicUser(d.following)).filter(Boolean),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};
