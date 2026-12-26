import { Router } from 'express';
import {
  createEntry,
  getCalendar,
  getEntries,
  getStats,
  removeEntry,
  updateEntry,
} from '../controllers/learningController.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import { writeLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import {
  calendarValidator,
  createLearningValidator,
  learningIdValidator,
  listLearningValidator,
  updateLearningValidator,
} from '../validators/learningValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', listLearningValidator, validateRequest, getEntries);
router.get('/stats', getStats);
router.get('/calendar', calendarValidator, validateRequest, getCalendar);

router.post('/', verifyCsrf, writeLimiter, createLearningValidator, validateRequest, createEntry);
router.put('/:id', verifyCsrf, writeLimiter, updateLearningValidator, validateRequest, updateEntry);
router.delete('/:id', verifyCsrf, writeLimiter, learningIdValidator, validateRequest, removeEntry);

export default router;
