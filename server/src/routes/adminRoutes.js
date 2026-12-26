import { Router } from 'express';
import {
  dashboard,
  getAnonymousComments,
  getAnonymousPosts,
  getAuditLogs,
  getComments,
  getGroups,
  getPosts,
  getReports,
  getUsers,
  removeComment,
  removeGroup,
  removePost,
  removeUser,
  revealCommentAuthor,
  revealPostAuthor,
  reviewReport,
  updateUserStatus,
} from '../controllers/adminController.js';
import { ROLES } from '../constants/index.js';
import { requireAuth, requireRole, verifyCsrf } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import {
  moderationReasonValidator,
  mongoIdParam,
  revealAuthorValidator,
  reviewReportValidator,
  updateUserStatusValidator,
} from '../validators/adminValidators.js';

const router = Router();

// Every admin route enforces authentication + strict ADMIN role authorization.
router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/dashboard', dashboard);

router.get('/users', getUsers);
router.put('/users/:id/status', verifyCsrf, writeLimiter, updateUserStatusValidator, validateRequest, updateUserStatus);
router.delete('/users/:id', verifyCsrf, writeLimiter, moderationReasonValidator, validateRequest, removeUser);

router.get('/posts', getPosts);
router.get('/anonymous-posts', getAnonymousPosts);
router.post('/anonymous-posts/:id/reveal-author', verifyCsrf, writeLimiter, revealAuthorValidator, validateRequest, revealPostAuthor);
router.delete('/posts/:id', verifyCsrf, writeLimiter, moderationReasonValidator, validateRequest, removePost);

router.get('/comments', getComments);
router.get('/anonymous-comments', getAnonymousComments);
router.post('/anonymous-comments/:id/reveal-author', verifyCsrf, writeLimiter, revealAuthorValidator, validateRequest, revealCommentAuthor);
router.delete('/comments/:id', verifyCsrf, writeLimiter, moderationReasonValidator, validateRequest, removeComment);

router.get('/groups', getGroups);
router.delete('/groups/:id', verifyCsrf, writeLimiter, moderationReasonValidator, validateRequest, removeGroup);

router.get('/reports', getReports);
router.put('/reports/:id', verifyCsrf, writeLimiter, reviewReportValidator, validateRequest, reviewReport);

// Append-only audit logs: read-only API (no update or delete endpoints exist).
router.get('/audit-logs', getAuditLogs);

// Keep mongoIdParam referenced cleanly if needed for future single-item admin reads.
void mongoIdParam;

export default router;
