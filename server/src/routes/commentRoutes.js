import { Router } from 'express';
import { editComment, removeComment } from '../controllers/commentController.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import { commentIdValidator, updateCommentValidator } from '../validators/socialValidators.js';

const router = Router();

router.use(requireAuth);

router.put('/:id', verifyCsrf, writeLimiter, updateCommentValidator, validateRequest, editComment);
router.delete('/:id', verifyCsrf, writeLimiter, commentIdValidator, validateRequest, removeComment);

export default router;
