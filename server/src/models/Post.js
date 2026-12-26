import mongoose from 'mongoose';
import { POST_TYPES } from '../constants/index.js';

const isSafeHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const postSchema = new mongoose.Schema(
  {
    // Always references the actual registered author — NEVER replaced with "Guest".
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Post content is required.'],
      trim: true,
      minlength: [5, 'Post content must be at least 5 characters.'],
      maxlength: [3000, 'Post content cannot exceed 3000 characters.'],
    },
    postType: {
      type: String,
      enum: POST_TYPES,
      default: 'learning_update',
      index: true,
    },
    externalUrl: {
      type: String,
      trim: true,
      maxlength: [400, 'External URL cannot exceed 400 characters.'],
      default: '',
      validate: {
        validator: isSafeHttpUrl,
        message: 'External URL must be a valid http:// or https:// URL.',
      },
    },
    hashtags: {
      type: [String],
      default: [],
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true,
    },
    likeCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    commentCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ likeCount: -1, commentCount: -1, createdAt: -1 });
postSchema.index({ group: 1, createdAt: -1 });
postSchema.index({ user: 1, isAnonymous: 1, createdAt: -1 });
postSchema.index({ hashtags: 1 });

const Post = mongoose.model('Post', postSchema);

export default Post;
