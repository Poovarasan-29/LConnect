import { Router } from 'express';
import {
  follow,
  getFollowers,
  getFollowing,
  getMyProfile,
  getUserProfile,
  getUsers,
  unfollow,
  updateMe,
} from '../controllers/userController.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import { updateProfileValidator, userIdValidator } from '../validators/socialValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', getUsers);
router.get('/me', getMyProfile);
router.put('/me', verifyCsrf, writeLimiter, updateProfileValidator, validateRequest, updateMe);
router.get('/:id', userIdValidator, validateRequest, getUserProfile);
router.get('/:id/followers', userIdValidator, validateRequest, getFollowers);
router.get('/:id/following', userIdValidator, validateRequest, getFollowing);
router.post('/:id/follow', verifyCsrf, writeLimiter, userIdValidator, validateRequest, follow);
router.delete('/:id/follow', verifyCsrf, writeLimiter, userIdValidator, validateRequest, unfollow);

export default router;
