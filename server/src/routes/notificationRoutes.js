import { Router } from 'express';
import { param } from 'express-validator';
import {
  getNotifications,
  markAllRead,
  markOneRead,
} from '../controllers/notificationController.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import { validateRequest } from '../middlewares/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', getNotifications);
router.put('/read-all', verifyCsrf, markAllRead);
router.put(
  '/:id/read',
  verifyCsrf,
  [param('id').isMongoId().withMessage('Invalid notification ID.')],
  validateRequest,
  markOneRead
);

export default router;
