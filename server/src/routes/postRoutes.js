import { Router } from 'express';
import { param } from 'express-validator';
import {
  createComment,
  editPost,
  getComments,
  getFeed,
  getMyPosts,
  getPostReactions,
  getSinglePost,
  likeOrUnlikePost,
  publishFromLearning,
  publishPost,
  removePost,
  submitPostReport,
} from '../controllers/postController.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import {
  createCommentValidator,
  createPostValidator,
  listPostsValidator,
  postIdValidator,
  reportPostValidator,
  reactionValidator,
  updatePostValidator,
} from '../validators/socialValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', listPostsValidator, validateRequest, getFeed);
router.get('/mine', getMyPosts);
router.get('/:id', postIdValidator, validateRequest, getSinglePost);
router.get('/:id/comments', postIdValidator, validateRequest, getComments);
router.get('/:id/reactions', postIdValidator, validateRequest, getPostReactions);

router.post('/', verifyCsrf, writeLimiter, createPostValidator, validateRequest, publishPost);
router.post(
  '/from-learning/:entryId',
  verifyCsrf,
  writeLimiter,
  [param('entryId').isMongoId().withMessage('Invalid learning entry ID.')],
  validateRequest,
  publishFromLearning
);
router.put('/:id', verifyCsrf, writeLimiter, updatePostValidator, validateRequest, editPost);
router.delete('/:id', verifyCsrf, writeLimiter, postIdValidator, validateRequest, removePost);
router.post('/:id/like', verifyCsrf, writeLimiter, reactionValidator, validateRequest, likeOrUnlikePost);
router.post('/:id/comments', verifyCsrf, writeLimiter, createCommentValidator, validateRequest, createComment);
router.post('/:id/report', verifyCsrf, writeLimiter, reportPostValidator, validateRequest, submitPostReport);

export default router;
