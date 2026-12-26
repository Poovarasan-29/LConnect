import { Router } from 'express';
import {
  create,
  createPostInGroup,
  edit,
  getOne,
  getPosts,
  join,
  leave,
  list,
  reviewRequest,
} from '../controllers/groupController.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import {
  createGroupValidator,
  groupIdValidator,
  membershipActionValidator,
  updateGroupValidator,
} from '../validators/groupValidators.js';
import { createPostValidator } from '../validators/socialValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.get('/:id', groupIdValidator, validateRequest, getOne);
router.get('/:id/posts', groupIdValidator, validateRequest, getPosts);

router.post('/', verifyCsrf, writeLimiter, createGroupValidator, validateRequest, create);
router.put('/:id', verifyCsrf, writeLimiter, updateGroupValidator, validateRequest, edit);
router.post('/:id/join', verifyCsrf, writeLimiter, groupIdValidator, validateRequest, join);
router.post('/:id/leave', verifyCsrf, writeLimiter, groupIdValidator, validateRequest, leave);
router.post(
  '/:id/requests/:userId',
  verifyCsrf,
  writeLimiter,
  membershipActionValidator,
  validateRequest,
  reviewRequest
);
router.post(
  '/:id/posts',
  verifyCsrf,
  writeLimiter,
  groupIdValidator,
  createPostValidator,
  validateRequest,
  createPostInGroup
);

export default router;
