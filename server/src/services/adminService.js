import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import Follow from '../models/Follow.js';
import Group from '../models/Group.js';
import GroupMembership from '../models/GroupMembership.js';
import LearningEntry from '../models/LearningEntry.js';
import Report from '../models/Report.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import AdminAuditLog from '../models/AdminAuditLog.js';
import { ACCOUNT_STATUS, AUDIT_ACTIONS, ROLES } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';
import { serializeAdminUser } from '../serializers/userSerializer.js';
import {
  serializeAdminComment,
  serializeAdminPost,
  serializeAuditLog,
} from '../serializers/adminSerializer.js';
import { recordAuditLog } from './auditService.js';
import { deleteGroupCascade } from './groupService.js';

export const getDashboardOverview = async () => {
  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    blockedUsers,
    totalPosts,
    anonymousPosts,
    totalComments,
    anonymousComments,
    totalGroups,
    pendingReports,
    auditEventsCount,
  ] = await Promise.all([
    User.countDocuments({ role: ROLES.USER }),
    User.countDocuments({ role: ROLES.USER, status: ACCOUNT_STATUS.ACTIVE }),
    User.countDocuments({ role: ROLES.USER, status: ACCOUNT_STATUS.SUSPENDED }),
    User.countDocuments({ role: ROLES.USER, status: ACCOUNT_STATUS.BLOCKED }),
    Post.countDocuments(),
    Post.countDocuments({ isAnonymous: true }),
    Comment.countDocuments(),
    Comment.countDocuments({ isAnonymous: true }),
    Group.countDocuments(),
    Report.countDocuments({ status: 'pending' }),
    AdminAuditLog.countDocuments(),
  ]);

  return {
    metrics: {
      totalUsers,
      activeUsers,
      suspendedUsers,
      blockedUsers,
      totalPosts,
      anonymousPosts,
      totalComments,
      anonymousComments,
      totalGroups,
      pendingReports,
      auditEventsCount,
    },
  };
};

export const listAdminUsers = async ({ search = '', status = '', page = 1, limit = 15 } = {}) => {
  const filter = {};
  if (status && Object.values(ACCOUNT_STATUS).includes(status)) {
    filter.status = status;
  }
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { fullName: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return {
    items: users.map(serializeAdminUser),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const changeUserStatus = async (adminId, targetUserId, { status, reason = '' }) => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404, null, 'NOT_FOUND');
  }
  if (user.role === ROLES.ADMIN) {
    throw new AppError('Administrator accounts cannot be suspended or blocked here.', 400, null, 'PROTECTED_ADMIN');
  }

  const previousStatus = user.status;
  user.status = status;
  user.statusReason = reason.trim();

  // Immediately revoke active sessions whenever suspended or blocked.
  if (status === ACCOUNT_STATUS.SUSPENDED || status === ACCOUNT_STATUS.BLOCKED) {
    user.tokenVersion = (user.tokenVersion || 0) + 1;
  }
  await user.save();

  const actionMap = {
    [ACCOUNT_STATUS.SUSPENDED]: AUDIT_ACTIONS.USER_SUSPENDED,
    [ACCOUNT_STATUS.BLOCKED]: AUDIT_ACTIONS.USER_BLOCKED,
    [ACCOUNT_STATUS.ACTIVE]: AUDIT_ACTIONS.USER_REACTIVATED,
  };

  await recordAuditLog(
    {
      adminId,
      action: actionMap[status],
      targetType: 'user',
      targetId: String(user._id),
      reason: reason.trim(),
      metadata: {
        previousStatus,
        newStatus: status,
        targetEmail: user.email,
      },
    },
    { strict: true }
  );

  return serializeAdminUser(user);
};

export const deleteUserAccount = async (adminId, targetUserId, reason = '') => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new AppError('User not found.', 404, null, 'NOT_FOUND');
  }
  if (user.role === ROLES.ADMIN) {
    throw new AppError('Administrator accounts cannot be deleted here.', 400, null, 'PROTECTED_ADMIN');
  }

  const snapshot = { email: user.email, fullName: user.fullName };

  const userPosts = await Post.find({ user: user._id }).select('_id').lean();
  const postIds = userPosts.map((p) => p._id);

  await Promise.all([
    PasswordResetToken.deleteMany({ user: user._id }),
    LearningEntry.deleteMany({ user: user._id }),
    Follow.deleteMany({ $or: [{ follower: user._id }, { following: user._id }] }),
    Like.deleteMany({ $or: [{ user: user._id }, { post: { $in: postIds } }] }),
    Comment.deleteMany({ $or: [{ user: user._id }, { post: { $in: postIds } }] }),
    GroupMembership.deleteMany({ user: user._id }),
    Post.deleteMany({ user: user._id }),
    user.deleteOne(),
  ]);

  await recordAuditLog(
    {
      adminId,
      action: AUDIT_ACTIONS.USER_DELETED,
      targetType: 'user',
      targetId: String(targetUserId),
      reason: reason.trim(),
      metadata: snapshot,
    },
    { strict: true }
  );

  return { deletedId: String(targetUserId) };
};

export const listAdminPosts = async ({ anonymousOnly = false, page = 1, limit = 15 } = {}) => {
  const filter = anonymousOnly ? { isAnonymous: true } : {};
  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'fullName email status avatar')
      .lean(),
    Post.countDocuments(filter),
  ]);

  return {
    items: posts.map((post) => serializeAdminPost(post, { revealAuthor: false })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

/**
 * Strictly audited Guest identity reveal for an anonymous post.
 * If audit log persistence fails, identity is NOT returned.
 */
export const revealAnonymousPostAuthor = async (adminId, postId, reason = '') => {
  const post = await Post.findById(postId)
    .populate('user', 'fullName email status avatar')
    .lean();

  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }

  await recordAuditLog(
    {
      adminId,
      action: AUDIT_ACTIONS.ANONYMOUS_POST_IDENTITY_REVEALED,
      targetType: 'post',
      targetId: String(post._id),
      reason: reason.trim() || 'Administrative moderation inspection',
      metadata: {
        isAnonymous: Boolean(post.isAnonymous),
        revealedUserId: post.user?._id ? String(post.user._id) : null,
        revealedEmail: post.user?.email || null,
      },
    },
    { strict: true }
  );

  return serializeAdminPost(post, { revealAuthor: true });
};

export const deletePostByAdmin = async (adminId, postId, reason = '') => {
  const post = await Post.findById(postId);
  if (!post) {
    throw new AppError('Post not found.', 404, null, 'NOT_FOUND');
  }

  const snapshot = { isAnonymous: post.isAnonymous, ownerId: String(post.user) };
  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    Like.deleteMany({ post: post._id }),
    post.deleteOne(),
  ]);

  await recordAuditLog(
    {
      adminId,
      action: AUDIT_ACTIONS.POST_DELETED_BY_ADMIN,
      targetType: 'post',
      targetId: String(postId),
      reason: reason.trim(),
      metadata: snapshot,
    },
    { strict: true }
  );

  return { deletedId: String(postId) };
};

export const listAdminComments = async ({ anonymousOnly = false, page = 1, limit = 20 } = {}) => {
  const filter = anonymousOnly ? { isAnonymous: true } : {};
  const skip = (page - 1) * limit;

  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'fullName email status avatar')
      .lean(),
    Comment.countDocuments(filter),
  ]);

  return {
    items: comments.map((comment) => serializeAdminComment(comment, { revealAuthor: false })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const revealAnonymousCommentAuthor = async (adminId, commentId, reason = '') => {
  const comment = await Comment.findById(commentId)
    .populate('user', 'fullName email status avatar')
    .lean();

  if (!comment) {
    throw new AppError('Comment not found.', 404, null, 'NOT_FOUND');
  }

  await recordAuditLog(
    {
      adminId,
      action: AUDIT_ACTIONS.ANONYMOUS_COMMENT_IDENTITY_REVEALED,
      targetType: 'comment',
      targetId: String(comment._id),
      reason: reason.trim() || 'Administrative moderation inspection',
      metadata: {
        isAnonymous: Boolean(comment.isAnonymous),
        revealedUserId: comment.user?._id ? String(comment.user._id) : null,
        revealedEmail: comment.user?.email || null,
      },
    },
    { strict: true }
  );

  return serializeAdminComment(comment, { revealAuthor: true });
};

export const deleteCommentByAdmin = async (adminId, commentId, reason = '') => {
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new AppError('Comment not found.', 404, null, 'NOT_FOUND');
  }

  const postId = comment.post;
  const snapshot = { isAnonymous: comment.isAnonymous, ownerId: String(comment.user), postId: String(postId) };
  await comment.deleteOne();
  const updatedPost = await Post.findByIdAndUpdate(postId, { $inc: { commentCount: -1 } }, { new: true });
  if (updatedPost && updatedPost.commentCount < 0) {
    updatedPost.commentCount = 0;
    await updatedPost.save();
  }

  await recordAuditLog(
    {
      adminId,
      action: AUDIT_ACTIONS.COMMENT_DELETED_BY_ADMIN,
      targetType: 'comment',
      targetId: String(commentId),
      reason: reason.trim(),
      metadata: snapshot,
    },
    { strict: true }
  );

  return { deletedId: String(commentId) };
};

export const listAdminGroups = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [groups, total] = await Promise.all([
    Group.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate('creator', 'fullName email').lean(),
    Group.countDocuments(),
  ]);

  return {
    items: groups.map((g) => ({
      id: String(g._id),
      name: g.name,
      category: g.category,
      visibility: g.visibility,
      memberCount: g.memberCount || 0,
      creator: g.creator ? { id: String(g.creator._id), fullName: g.creator.fullName, email: g.creator.email } : null,
      createdAt: g.createdAt,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const removeGroupByAdmin = async (adminId, groupId, reason = '') => {
  const group = await Group.findById(groupId).lean();
  if (!group) {
    throw new AppError('Group not found.', 404, null, 'NOT_FOUND');
  }

  await deleteGroupCascade(groupId);

  await recordAuditLog(
    {
      adminId,
      action: AUDIT_ACTIONS.GROUP_DELETED_BY_ADMIN,
      targetType: 'group',
      targetId: String(groupId),
      reason: reason.trim(),
      metadata: { groupName: group.name },
    },
    { strict: true }
  );

  return { deletedId: String(groupId) };
};

export const listReports = async ({ status = '', page = 1, limit = 20 } = {}) => {
  const filter = {};
  if (['pending', 'resolved', 'dismissed'].includes(status)) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [reports, total] = await Promise.all([
    Report.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reporter', 'fullName email')
      .populate('reviewedBy', 'fullName email')
      .lean(),
    Report.countDocuments(filter),
  ]);

  return {
    items: reports.map((r) => ({
      id: String(r._id),
      targetType: r.targetType,
      targetId: String(r.targetId),
      category: r.category,
      reason: r.reason || '',
      status: r.status,
      resolutionNote: r.resolutionNote || '',
      reporter: r.reporter ? { id: String(r.reporter._id), fullName: r.reporter.fullName, email: r.reporter.email } : null,
      reviewedBy: r.reviewedBy ? { id: String(r.reviewedBy._id), fullName: r.reviewedBy.fullName } : null,
      reviewedAt: r.reviewedAt,
      createdAt: r.createdAt,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const updateReportDecision = async (adminId, reportId, { status, resolutionNote = '' }) => {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new AppError('Report not found.', 404, null, 'NOT_FOUND');
  }

  report.status = status;
  report.resolutionNote = resolutionNote.trim();
  report.reviewedBy = adminId;
  report.reviewedAt = new Date();
  await report.save();

  await recordAuditLog(
    {
      adminId,
      action: status === 'resolved' ? AUDIT_ACTIONS.REPORT_RESOLVED : AUDIT_ACTIONS.REPORT_DISMISSED,
      targetType: 'report',
      targetId: String(report._id),
      reason: resolutionNote.trim(),
      metadata: {
        category: report.category,
        reportedTargetType: report.targetType,
        reportedTargetId: String(report.targetId),
      },
    },
    { strict: true }
  );

  return { id: String(report._id), status: report.status };
};

export const listAuditLogs = async ({ action = '', page = 1, limit = 25 } = {}) => {
  const filter = {};
  if (action && Object.values(AUDIT_ACTIONS).includes(action)) {
    filter.action = action;
  }

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AdminAuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('admin', 'fullName email')
      .lean(),
    AdminAuditLog.countDocuments(filter),
  ]);

  return {
    items: logs.map(serializeAuditLog),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};
