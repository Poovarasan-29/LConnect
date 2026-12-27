export const serializeLearningEntry = (entry) => {
  if (!entry) return null;

  return {
    id: String(entry._id),
    title: entry.title,
    description: entry.description,
    category: entry.category,
    learningDate: entry.learningDate,
    timeSpentMinutes: entry.timeSpentMinutes ?? null,
    keyTakeaways: entry.keyTakeaways || '',
    referenceUrls: Array.isArray(entry.referenceUrls) ? entry.referenceUrls : [],
    visibility: entry.visibility,
    convertedPostId: entry.convertedPost ? String(entry.convertedPost) : null,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
};

/**
 * Strict serializer for public learning entries shown on other users' profiles.
 * Rejects private records defensively even if a caller forgets to filter.
 */
export const serializePublicLearningEntry = (entry) => {
  if (!entry || !['public', 'connections'].includes(entry.visibility)) {
    return null;
  }

  return serializeLearningEntry(entry);
};
