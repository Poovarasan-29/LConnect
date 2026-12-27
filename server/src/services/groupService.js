import Group from '../models/Group.js';
import GroupMembership from '../models/GroupMembership.js';
import Post from '../models/Post.js';
import { AppError } from '../utils/AppError.js';
import { serializePublicUser } from '../serializers/userSerializer.js';
import { createPost, listFeedPosts } from './postService.js';
import { createNotification } from './notificationService.js';

const serializeGroup = (group, membership = null) => ({
  id: String(group._id),
  name: group.name,
  description: group.description,
  category: group.category,
  coverImage: group.coverImage,
  visibility: group.visibility,
  memberCount: group.memberCount || 0,
  membershipStatus: membership?.status || 'none',
  membershipRole: membership?.role || null,
  createdAt: group.createdAt,
  updatedAt: group.updatedAt,
});

export const createGroup = async (userId, payload) => {
  const existing = await Group.findOne({
    name: { $regex: `^${payload.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
  }).lean();

  if (existing) {
    throw new AppError('A group with this name already exists.', 409, null, 'GROUP_EXISTS');
  }

  const group = await Group.create({
    name: payload.name.trim(),
    description: payload.description.trim(),
    category: payload.category,
    coverImage: payload.coverImage || '/covers/mern.svg',
    visibility: payload.visibility === 'private' ? 'private' : 'public',
    creator: userId,
    memberCount: 1,
  });

  const membership = await GroupMembership.create({
    group: group._id,
    user: userId,
    role: 'admin',
    status: 'active',
  });

  return serializeGroup(group, membership);
};

export const listGroups = async (viewerId, { search = '', category = '', mine = false, page = 1, limit = 12 } = {}) => {
  const filter = {};
  if (category) filter.category = category;
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  if (mine && viewerId) {
    const myMemberships = await GroupMembership.find({ user: viewerId, status: 'active' })
      .select('group')
      .lean();
    filter._id = { $in: myMemberships.map((m) => m.group) };
  }

  const skip = (page - 1) * limit;
  const [groups, total] = await Promise.all([
    Group.find(filter).sort({ memberCount: -1, createdAt: -1 }).skip(skip).limit(limit).lean(),
    Group.countDocuments(filter),
  ]);

  const groupIds = groups.map((g) => g._id);
  const memberships = viewerId
    ? await GroupMembership.find({ group: { $in: groupIds }, user: viewerId }).lean()
    : [];
  const membershipMap = new Map(memberships.map((m) => [String(m.group), m]));

  return {
    items: groups.map((g) => serializeGroup(g, membershipMap.get(String(g._id)) || null)),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const getGroupDetails = async (viewerId, groupId) => {
  const group = await Group.findById(groupId).lean();
  if (!group) {
    throw new AppError('Group not found.', 404, null, 'NOT_FOUND');
  }

  const membership = viewerId
    ? await GroupMembership.findOne({ group: groupId, user: viewerId }).lean()
    : null;

  const isMember = membership?.status === 'active';
  const isOwner = isMember && membership?.role === 'admin';
  const isManager = isMember && ['admin', 'moderator'].includes(membership?.role);

  let pendingRequests = [];

  // The member list is open to every signed-in learner, even for private groups.
  const memberDocs = await GroupMembership.find({ group: groupId, status: 'active' })
    .sort({ role: 1, createdAt: 1 })
    .limit(60)
    .populate('user', 'fullName avatar bio')
    .lean();

  const members = memberDocs
    .filter((m) => m.user)
    .map((m) => ({
      user: serializePublicUser(m.user),
      role: m.role,
      joinedAt: m.createdAt,
    }));

  if (isManager) {
    const pendingDocs = await GroupMembership.find({ group: groupId, status: 'pending' })
      .sort({ createdAt: 1 })
      .populate('user', 'fullName avatar bio')
      .lean();

    pendingRequests = pendingDocs
      .filter((m) => m.user)
      .map((m) => ({
        user: serializePublicUser(m.user),
        requestedAt: m.createdAt,
      }));
  }

  return {
    group: serializeGroup(group, membership),
    canViewPosts: group.visibility === 'public' || isMember,
    isManager,
    isOwner,
    members,
    pendingRequests,
  };
};

export const updateGroup = async (userId, groupId, payload, isPlatformAdmin = false) => {
  const group = await Group.findById(groupId);
  if (!group) {
    throw new AppError('Group not found.', 404, null, 'NOT_FOUND');
  }

  const membership = await GroupMembership.findOne({ group: groupId, user: userId, status: 'active' });
  const isGroupManager = membership && ['admin', 'moderator'].includes(membership.role);

  if (!isGroupManager && !isPlatformAdmin) {
    throw new AppError('Only group administrators can edit this group.', 403, null, 'FORBIDDEN');
  }

  if (payload.name) group.name = payload.name.trim();
  if (payload.description) group.description = payload.description.trim();
  if (payload.category) group.category = payload.category;
  if (payload.coverImage) group.coverImage = payload.coverImage;

  // Switching a group between public and private is an owner-only decision.
  if (payload.visibility && payload.visibility !== group.visibility) {
    const isOwner = membership?.role === 'admin';
    if (!isOwner && !isPlatformAdmin) {
      throw new AppError('Only the group owner can change who may see this group.', 403, null, 'FORBIDDEN');
    }
    group.visibility = payload.visibility;
  }

  await group.save();
  return serializeGroup(group, membership);
};

export const joinGroup = async (userId, groupId) => {
  const group = await Group.findById(groupId);
  if (!group) {
    throw new AppError('Group not found.', 404, null, 'NOT_FOUND');
  }

  const existing = await GroupMembership.findOne({ group: groupId, user: userId });
  if (existing) {
    if (existing.status === 'active') {
      throw new AppError('You are already a member of this group.', 409, null, 'ALREADY_MEMBER');
    }
    if (existing.status === 'pending') {
      throw new AppError('Your membership request is already pending approval.', 409, null, 'REQUEST_PENDING');
    }
    // Re-open rejected request cleanly
    existing.status = group.visibility === 'private' ? 'pending' : 'active';
    await existing.save();
    if (existing.status === 'active') {
      await Group.findByIdAndUpdate(groupId, { $inc: { memberCount: 1 } });
    }
    return { status: existing.status };
  }

  const status = group.visibility === 'private' ? 'pending' : 'active';
  try {
    await GroupMembership.create({ group: groupId, user: userId, role: 'member', status });
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('Membership request already exists.', 409, null, 'DUPLICATE_MEMBERSHIP');
    }
    throw error;
  }

  if (status === 'active') {
    await Group.findByIdAndUpdate(groupId, { $inc: { memberCount: 1 } });
  } else {
    const admins = await GroupMembership.find({
      group: groupId,
      status: 'active',
      role: { $in: ['admin', 'moderator'] },
    }).select('user').lean();

    await Promise.all(
      admins.map((admin) =>
        createNotification({
          recipientId: admin.user,
          actorId: userId,
          type: 'group_request',
          entityType: 'group',
          entityId: groupId,
          message: `Someone requested to join ${group.name}.`,
        })
      )
    );
  }

  return { status };
};

export const leaveGroup = async (userId, groupId, { transferToUserId = null, deleteGroup = false } = {}) => {
  const membership = await GroupMembership.findOne({ group: groupId, user: userId });
  if (!membership) {
    throw new AppError('You are not a member of this group.', 404, null, 'NOT_MEMBER');
  }

  if (membership.status === 'active' && membership.role === 'admin') {
    const otherAdminCount = await GroupMembership.countDocuments({
      group: groupId,
      role: 'admin',
      status: 'active',
      user: { $ne: userId },
    });

    if (otherAdminCount === 0) {
      // The last owner must either hand the group to someone else or delete it.
      if (deleteGroup) {
        await deleteGroupCascade(groupId);
        return { left: true, groupDeleted: true };
      }

      if (!transferToUserId) {
        const candidates = await GroupMembership.find({
          group: groupId,
          status: 'active',
          user: { $ne: userId },
        })
          .sort({ role: 1, createdAt: 1 })
          .limit(20)
          .populate('user', 'fullName avatar')
          .lean();

        throw new AppError(
          'You are the group owner. Choose a new owner or delete the group before leaving.',
          409,
          {
            candidates: candidates
              .filter((m) => m.user)
              .map((m) => ({ ...serializePublicUser(m.user), role: m.role })),
          },
          'OWNER_ACTION_REQUIRED'
        );
      }

      const successor = await GroupMembership.findOne({
        group: groupId,
        user: transferToUserId,
        status: 'active',
      });
      if (!successor) {
        throw new AppError('Choose an active member to become the new owner.', 400, null, 'INVALID_SUCCESSOR');
      }

      successor.role = 'admin';
      await successor.save();

      const group = await Group.findById(groupId).select('name').lean();
      await createNotification({
        recipientId: transferToUserId,
        actorId: userId,
        type: 'group_approved',
        entityType: 'group',
        entityId: groupId,
        message: `You are now the owner of ${group?.name || 'a group'}.`,
      });
    }
  }

  const wasActive = membership.status === 'active';
  await membership.deleteOne();

  if (wasActive) {
    const updated = await Group.findByIdAndUpdate(
      groupId,
      { $inc: { memberCount: -1 } },
      { new: true }
    );
    if (updated && updated.memberCount < 0) {
      updated.memberCount = 0;
      await updated.save();
    }
  }

  return { left: true, groupDeleted: false };
};

export const deleteOwnedGroup = async (userId, groupId) => {
  const owner = await GroupMembership.exists({ group: groupId, user: userId, status: 'active', role: 'admin' });
  if (!owner) throw new AppError('Only the group owner can delete this group.', 403, null, 'FORBIDDEN');
  await deleteGroupCascade(groupId);
  return { deletedId: String(groupId) };
};

// Owners promote trusted members to moderator so invitations and requests can be shared.
export const changeMemberRole = async (actorId, groupId, targetUserId, role) => {
  const owner = await GroupMembership.findOne({ group: groupId, user: actorId, status: 'active', role: 'admin' });
  if (!owner) throw new AppError('Only the group owner can change member roles.', 403, null, 'FORBIDDEN');
  if (String(actorId) === String(targetUserId)) throw new AppError('You cannot change your own role.', 400, null, 'INVALID_TARGET');

  const target = await GroupMembership.findOne({ group: groupId, user: targetUserId, status: 'active' });
  if (!target) throw new AppError('Active member not found in this group.', 404, null, 'NOT_FOUND');

  target.role = role;
  await target.save();
  return { userId: String(targetUserId), role: target.role };
};

export const listGroupMembers = async (viewerId, groupId, { page = 1, limit = 24 } = {}) => {
  const group = await Group.findById(groupId).select('visibility').lean();
  if (!group) throw new AppError('Group not found.', 404, null, 'NOT_FOUND');

  const [docs, total] = await Promise.all([
    GroupMembership.find({ group: groupId, status: 'active' })
      .sort({ role: 1, createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user', 'fullName avatar bio')
      .lean(),
    GroupMembership.countDocuments({ group: groupId, status: 'active' }),
  ]);

  return {
    items: docs
      .filter((m) => m.user)
      .map((m) => ({ user: serializePublicUser(m.user), role: m.role, joinedAt: m.createdAt })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const reviewMembershipRequest = async (actorId, groupId, targetUserId, action) => {
  const manager = await GroupMembership.findOne({
    group: groupId,
    user: actorId,
    status: 'active',
    role: { $in: ['admin', 'moderator'] },
  });

  if (!manager) {
    throw new AppError('Only group admins or moderators can review requests.', 403, null, 'FORBIDDEN');
  }

  const requestDoc = await GroupMembership.findOne({
    group: groupId,
    user: targetUserId,
    status: 'pending',
  });

  if (!requestDoc) {
    throw new AppError('Pending membership request not found.', 404, null, 'NOT_FOUND');
  }

  if (action === 'approve') {
    requestDoc.status = 'active';
    await requestDoc.save();
    await Group.findByIdAndUpdate(groupId, { $inc: { memberCount: 1 } });
  } else {
    requestDoc.status = 'rejected';
    await requestDoc.save();
  }

  const group = await Group.findById(groupId).select('name').lean();
  await createNotification({
    recipientId: targetUserId,
    actorId: actorId,
    type: action === 'approve' ? 'group_approved' : 'group_rejected',
    entityType: 'group',
    entityId: groupId,
    message:
      action === 'approve'
        ? `Your request to join ${group?.name || 'a group'} was approved.`
        : `Your request to join ${group?.name || 'a group'} was declined.`,
  });

  return { status: requestDoc.status };
};

export const listGroupPosts = async (viewerId, groupId, query) => {
  const group = await Group.findById(groupId).lean();
  if (!group) {
    throw new AppError('Group not found.', 404, null, 'NOT_FOUND');
  }

  if (group.visibility === 'private') {
    const activeMembership = await GroupMembership.exists({
      group: groupId,
      user: viewerId,
      status: 'active',
    });
    if (!activeMembership) {
      throw new AppError('Join this private group to view its discussions.', 403, null, 'PRIVATE_GROUP');
    }
  }

  return listFeedPosts(viewerId, { ...query, groupId });
};

export const createGroupPost = async (userId, groupId, payload) => {
  const group = await Group.findById(groupId).lean();
  if (!group) {
    throw new AppError('Group not found.', 404, null, 'NOT_FOUND');
  }

  const activeMembership = await GroupMembership.exists({
    group: groupId,
    user: userId,
    status: 'active',
  });
  if (!activeMembership) {
    throw new AppError('You must be an active group member to post here.', 403, null, 'MEMBERSHIP_REQUIRED');
  }

  return createPost(userId, payload, { groupId });
};

export const deleteGroupCascade = async (groupId) => {
  await Promise.all([
    GroupMembership.deleteMany({ group: groupId }),
    Post.deleteMany({ group: groupId }),
    Group.findByIdAndDelete(groupId),
  ]);
};
