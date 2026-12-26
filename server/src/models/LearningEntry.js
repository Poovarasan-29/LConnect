import mongoose from 'mongoose';

export const LEARNING_CATEGORIES = Object.freeze([
  'Web Development',
  'MERN Stack',
  'Java & Backend',
  'DSA & Algorithms',
  'DevOps & Cloud',
  'AI & Machine Learning',
  'Databases',
  'System Design',
  'Mobile Development',
  'Cybersecurity',
  'Other',
]);

export const LEARNING_VISIBILITY = Object.freeze(['private', 'connections', 'public']);

const isSafeHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const learningEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Topic/title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters.'],
      maxlength: [140, 'Title cannot exceed 140 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters.'],
      maxlength: [3000, 'Description cannot exceed 3000 characters.'],
    },
    category: {
      type: String,
      enum: LEARNING_CATEGORIES,
      required: [true, 'Category is required.'],
      index: true,
    },
    learningDate: {
      type: String,
      required: [true, 'Learning date is required.'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Learning date must be in YYYY-MM-DD format.'],
      index: true,
    },
    timeSpentMinutes: {
      type: Number,
      min: [1, 'Time spent must be at least 1 minute.'],
      max: [1440, 'Time spent cannot exceed 1440 minutes (24 hours) per entry.'],
      default: null,
    },
    keyTakeaways: {
      type: String,
      trim: true,
      maxlength: [1500, 'Key takeaways cannot exceed 1500 characters.'],
      default: '',
    },
    referenceUrls: {
      type: [String],
      default: [],
      validate: {
        validator: (urls) =>
          urls.length <= 5 && urls.every((url) => typeof url === 'string' && isSafeHttpUrl(url)),
        message: 'Provide up to 5 valid http(s) reference URLs.',
      },
    },
    visibility: {
      type: String,
      enum: LEARNING_VISIBILITY,
      default: 'public',
      index: true,
    },
    convertedPost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

learningEntrySchema.index({ user: 1, learningDate: -1, createdAt: -1 });
learningEntrySchema.index({ user: 1, visibility: 1, learningDate: -1 });

const LearningEntry = mongoose.model('LearningEntry', learningEntrySchema);

export default LearningEntry;
