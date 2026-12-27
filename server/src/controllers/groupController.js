import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ROLES } from '../constants/index.js';
import {
  changeMemberRole,
  createGroup,
  createGroupPost,
  deleteOwnedGroup,
  getGroupDetails,
  joinGroup,
  leaveGroup,
  listGroupMembers,
  listGroupPosts,
  listGroups,
  reviewMembershipRequest,
  updateGroup,
} from '../services/groupService.js';

export const create = asyncHandler(async (req, res) => {
  const group = await createGroup(req.user._id, req.body);
  return sendSuccess(res, 201, 'Group created successfully!', { group });
});

export const list = asyncHandler(async (req, res) => {
  const { items, meta } = await listGroups(req.user._id, {
    search: req.query.search || '',
    category: req.query.category || '',
    mine: req.query.mine === 'true',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 12,
  });
  return sendSuccess(res, 200, 'Groups loaded.', { groups: items }, meta);
});

export const getOne = asyncHandler(async (req, res) => {
  const data = await getGroupDetails(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Group details loaded.', data);
});

export const edit = asyncHandler(async (req, res) => {
  const group = await updateGroup(
    req.user._id,
    req.params.id,
    req.body,
    req.user.role === ROLES.ADMIN
  );
  return sendSuccess(res, 200, 'Group updated.', { group });
});

export const join = asyncHandler(async (req, res) => {
  const result = await joinGroup(req.user._id, req.params.id);
  return sendSuccess(
    res,
    200,
    result.status === 'pending'
      ? 'Membership request sent for approval.'
      : 'You joined the group!',
    result
  );
});

export const leave = asyncHandler(async (req, res) => {
  const result = await leaveGroup(req.user._id, req.params.id, {
    transferToUserId: req.body?.transferToUserId || null,
    deleteGroup: Boolean(req.body?.deleteGroup),
  });
  return sendSuccess(
    res,
    200,
    result.groupDeleted ? 'Group deleted.' : 'You left the group.',
    result
  );
});

export const removeGroup = asyncHandler(async (req, res) => {
  const result = await deleteOwnedGroup(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Group deleted.', result);
});

export const setMemberRole = asyncHandler(async (req, res) => {
  const result = await changeMemberRole(req.user._id, req.params.id, req.params.userId, req.body.role);
  return sendSuccess(res, 200, 'Member role updated.', result);
});

export const getMembers = asyncHandler(async (req, res) => {
  const { items, meta } = await listGroupMembers(req.user._id, req.params.id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 24,
  });
  return sendSuccess(res, 200, 'Members loaded.', { members: items }, meta);
});

export const reviewRequest = asyncHandler(async (req, res) => {
  const result = await reviewMembershipRequest(
    req.user._id,
    req.params.id,
    req.params.userId,
    req.body.action
  );
  return sendSuccess(
    res,
    200,
    req.body.action === 'approve' ? 'Member approved.' : 'Request rejected.',
    result
  );
});

export const getPosts = asyncHandler(async (req, res) => {
  const { items, meta } = await listGroupPosts(req.user._id, req.params.id, {
    filter: req.query.filter || 'latest',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
  });
  return sendSuccess(res, 200, 'Group discussions loaded.', { posts: items }, meta);
});

export const createPostInGroup = asyncHandler(async (req, res) => {
  const post = await createGroupPost(req.user._id, req.params.id, req.body);
  return sendSuccess(res, 201, 'Discussion post published.', { post });
});
