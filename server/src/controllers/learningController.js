import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { serializeLearningEntry } from '../serializers/learningSerializer.js';
import { LEARNING_CATEGORIES } from '../models/LearningEntry.js';
import {
  createLearningEntry,
  deleteLearningEntry,
  getUserLearningCalendar,
  getUserLearningStats,
  listLearningEntries,
  updateLearningEntry,
} from '../services/learningService.js';

export const createEntry = asyncHandler(async (req, res) => {
  const entry = await createLearningEntry(req.user._id, req.body);
  return sendSuccess(res, 201, 'Learning entry logged successfully.', {
    entry: serializeLearningEntry(entry),
  });
});

export const getEntries = asyncHandler(async (req, res) => {
  const { items, meta } = await listLearningEntries(req.user._id, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 10,
    category: req.query.category,
    visibility: req.query.visibility,
    date: req.query.date,
    search: req.query.search,
  });

  return sendSuccess(
    res,
    200,
    'Learning history retrieved.',
    {
      entries: items.map(serializeLearningEntry),
      categories: LEARNING_CATEGORIES,
    },
    meta
  );
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await getUserLearningStats(req.user._id);
  return sendSuccess(res, 200, 'Learning statistics retrieved.', { stats });
});

export const getCalendar = asyncHandler(async (req, res) => {
  const calendar = await getUserLearningCalendar(req.user._id, req.query.month);
  return sendSuccess(res, 200, 'Learning calendar retrieved.', { calendar });
});

export const updateEntry = asyncHandler(async (req, res) => {
  const entry = await updateLearningEntry(req.user._id, req.params.id, req.body);
  return sendSuccess(res, 200, 'Learning entry updated successfully.', {
    entry: serializeLearningEntry(entry),
  });
});

export const removeEntry = asyncHandler(async (req, res) => {
  const result = await deleteLearningEntry(req.user._id, req.params.id);
  return sendSuccess(res, 200, 'Learning entry deleted.', result);
});
