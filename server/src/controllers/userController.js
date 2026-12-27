import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { serializeSelfUser } from '../serializers/userSerializer.js';
import {
  followUser,
  getPublicUserProfile,
  listFollowers,
  listFollowing,
  searchUsers,
  unfollowUser,
  updateOwnProfile,
} from '../services/userService.js';
import { createNotification } from '../services/notificationService.js';

export const getUsers = asyncHandler(async (req, res) => {
  const { items, meta } = await searchUsers(req.user._id, {
    search: req.query.search || '',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 12,
  });
  return sendSuccess(res, 200, 'Learners loaded.', { users: items }, meta);
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const profile = await getPublicUserProfile(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Profile loaded.', profile);
});

export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await getPublicUserProfile(req.user._id, req.user._id);
  return sendSuccess(res, 200, 'Profile loaded.', profile);
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await updateOwnProfile(req.user._id, req.body);
  return sendSuccess(res, 200, 'Profile updated successfully.', {
    user: serializeSelfUser(user),
  });
});

export const follow = asyncHandler(async (req, res) => {
  const result = await followUser(req.user._id, req.params.id);
  await createNotification({
    recipientId: req.params.id,
    actorId: req.user._id,
    type: 'follow',
    entityType: 'user',
    entityId: req.user._id,
    message: `${req.user.fullName} started following you.`,
  });
  return sendSuccess(res, 201, 'Now following learner.', result);
});

export const unfollow = asyncHandler(async (req, res) => {
  const result = await unfollowUser(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Unfollowed learner.', result);
});

export const getFollowers = asyncHandler(async (req, res) => {
  const { items, meta } = await listFollowers(req.user._id, req.params.id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Followers loaded.', { users: items }, meta);
});

export const getFollowing = asyncHandler(async (req, res) => {
  const { items, meta } = await listFollowing(req.user._id, req.params.id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Following loaded.', { users: items }, meta);
});
