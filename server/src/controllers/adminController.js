import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  changeUserStatus,
  deleteCommentByAdmin,
  deletePostByAdmin,
  deleteUserAccount,
  getDashboardOverview,
  listAdminComments,
  listAdminGroups,
  listAdminPosts,
  listAdminUsers,
  listAuditLogs,
  listReports,
  removeGroupByAdmin,
  revealAnonymousCommentAuthor,
  revealAnonymousPostAuthor,
  updateReportDecision,
} from '../services/adminService.js';

export const dashboard = asyncHandler(async (_req, res) => {
  const data = await getDashboardOverview();
  return sendSuccess(res, 200, 'Admin dashboard loaded.', data);
});

export const getUsers = asyncHandler(async (req, res) => {
  const { items, meta } = await listAdminUsers({
    search: req.query.search || '',
    status: req.query.status || '',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 15,
  });
  return sendSuccess(res, 200, 'Users loaded.', { users: items }, meta);
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await changeUserStatus(req.user._id, req.params.id, req.body);
  return sendSuccess(res, 200, `User account updated to ${user.status}.`, { user });
});

export const removeUser = asyncHandler(async (req, res) => {
  const result = await deleteUserAccount(req.user._id, req.params.id, req.body?.reason || '');
  return sendSuccess(res, 200, 'User account permanently deleted.', result);
});

export const getPosts = asyncHandler(async (req, res) => {
  const { items, meta } = await listAdminPosts({
    anonymousOnly: false,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 15,
  });
  return sendSuccess(res, 200, 'Posts loaded.', { posts: items }, meta);
});

export const getAnonymousPosts = asyncHandler(async (req, res) => {
  const { items, meta } = await listAdminPosts({
    anonymousOnly: true,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 15,
  });
  return sendSuccess(res, 200, 'Anonymous posts loaded (identities masked until revealed).', { posts: items }, meta);
});

export const revealPostAuthor = asyncHandler(async (req, res) => {
  const post = await revealAnonymousPostAuthor(req.user._id, req.params.id, req.body?.reason || '');
  return sendSuccess(res, 200, 'Author identity revealed and logged in audit history.', { post });
});

export const removePost = asyncHandler(async (req, res) => {
  const result = await deletePostByAdmin(req.user._id, req.params.id, req.body?.reason || '');
  return sendSuccess(res, 200, 'Post removed by administrator.', result);
});

export const getComments = asyncHandler(async (req, res) => {
  const { items, meta } = await listAdminComments({
    anonymousOnly: false,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Comments loaded.', { comments: items }, meta);
});

export const getAnonymousComments = asyncHandler(async (req, res) => {
  const { items, meta } = await listAdminComments({
    anonymousOnly: true,
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Anonymous comments loaded (identities masked until revealed).', { comments: items }, meta);
});

export const revealCommentAuthor = asyncHandler(async (req, res) => {
  const comment = await revealAnonymousCommentAuthor(req.user._id, req.params.id, req.body?.reason || '');
  return sendSuccess(res, 200, 'Commenter identity revealed and logged in audit history.', { comment });
});

export const removeComment = asyncHandler(async (req, res) => {
  const result = await deleteCommentByAdmin(req.user._id, req.params.id, req.body?.reason || '');
  return sendSuccess(res, 200, 'Comment removed by administrator.', result);
});

export const getGroups = asyncHandler(async (req, res) => {
  const { items, meta } = await listAdminGroups({
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Groups loaded.', { groups: items }, meta);
});

export const removeGroup = asyncHandler(async (req, res) => {
  const result = await removeGroupByAdmin(req.user._id, req.params.id, req.body?.reason || '');
  return sendSuccess(res, 200, 'Group deleted by administrator.', result);
});

export const getReports = asyncHandler(async (req, res) => {
  const { items, meta } = await listReports({
    status: req.query.status || '',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
  });
  return sendSuccess(res, 200, 'Reports loaded.', { reports: items }, meta);
});

export const reviewReport = asyncHandler(async (req, res) => {
  const result = await updateReportDecision(req.user._id, req.params.id, req.body);
  return sendSuccess(res, 200, `Report marked as ${result.status}.`, result);
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { items, meta } = await listAuditLogs({
    action: req.query.action || '',
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 25,
  });
  return sendSuccess(res, 200, 'Audit logs loaded.', { logs: items }, meta);
});
