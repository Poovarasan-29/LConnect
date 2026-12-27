import LearningEntry from '../models/LearningEntry.js';
import { AppError } from '../utils/AppError.js';
import { computeLearningStats, getTodayDateString } from '../utils/learningStats.js';

const normalizeEntryPayload = (payload) => {
  const urls = Array.isArray(payload.referenceUrls)
    ? Array.from(new Set(payload.referenceUrls.map((u) => u.trim()).filter(Boolean)))
    : [];

  const parsedMinutes =
    payload.timeSpentMinutes === '' || payload.timeSpentMinutes === null || payload.timeSpentMinutes === undefined
      ? null
      : Number(payload.timeSpentMinutes);

  return {
    title: payload.title.trim(),
    description: payload.description.trim(),
    category: payload.category,
    learningDate: payload.learningDate,
    timeSpentMinutes: parsedMinutes,
    keyTakeaways: typeof payload.keyTakeaways === 'string' ? payload.keyTakeaways.trim() : '',
    referenceUrls: urls,
    visibility: ['private', 'connections'].includes(payload.visibility) ? payload.visibility : 'public',
  };
};

export const createLearningEntry = async (userId, payload) => {
  const data = normalizeEntryPayload(payload);
  return LearningEntry.create({ user: userId, ...data });
};

export const listLearningEntries = async (userId, { page = 1, limit = 10, category, visibility, date, search }) => {
  const filter = { user: userId };

  if (category) filter.category = category;
  if (visibility) filter.visibility = visibility;
  if (date) filter.learningDate = date;
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    LearningEntry.find(filter)
      .sort({ learningDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    LearningEntry.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getUserLearningStats = async (userId) => {
  const entries = await LearningEntry.find({ user: userId })
    .select('learningDate timeSpentMinutes category visibility')
    .lean();

  return computeLearningStats(entries);
};

export const getUserLearningCalendar = async (userId, monthParam) => {
  const month = monthParam || getTodayDateString().slice(0, 7);
  const startDate = `${month}-01`;
  const endDate = `${month}-31`;

  const entries = await LearningEntry.find({
    user: userId,
    learningDate: { $gte: startDate, $lte: endDate },
  })
    .select('learningDate timeSpentMinutes category visibility')
    .lean();

  const dayMap = new Map();
  for (const entry of entries) {
    const current = dayMap.get(entry.learningDate) || {
      date: entry.learningDate,
      count: 0,
      minutes: 0,
      categories: new Set(),
    };
    current.count += 1;
    current.minutes += Number(entry.timeSpentMinutes) || 0;
    current.categories.add(entry.category);
    dayMap.set(entry.learningDate, current);
  }

  const days = Array.from(dayMap.values())
    .map((d) => ({
      date: d.date,
      count: d.count,
      minutes: d.minutes,
      categories: Array.from(d.categories),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return { month, days };
};

export const updateLearningEntry = async (userId, entryId, payload) => {
  const entry = await LearningEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Learning entry not found.', 404, null, 'NOT_FOUND');
  }

  if (String(entry.user) !== String(userId)) {
    throw new AppError('You can only edit your own learning entries.', 403, null, 'FORBIDDEN');
  }

  const data = normalizeEntryPayload(payload);
  Object.assign(entry, data);
  await entry.save();
  return entry;
};

export const deleteLearningEntry = async (userId, entryId) => {
  const entry = await LearningEntry.findById(entryId);
  if (!entry) {
    throw new AppError('Learning entry not found.', 404, null, 'NOT_FOUND');
  }

  if (String(entry.user) !== String(userId)) {
    throw new AppError('You can only delete your own learning entries.', 403, null, 'FORBIDDEN');
  }

  await entry.deleteOne();
  return { deletedId: String(entry._id) };
};

/**
 * Safe helper for public profiles (Phase 4): ALWAYS filters visibility to 'public'.
 */
export const getPublicLearningEntriesByUser = async (targetUserId, { page = 1, limit = 10 } = {}) => {
  const filter = { user: targetUserId, visibility: 'public' };
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    LearningEntry.find(filter)
      .sort({ learningDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    LearningEntry.countDocuments(filter),
  ]);

  return {
    items,
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};
