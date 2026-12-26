import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      index: true,
    },
    // Always references the actual registered author — NEVER replaced with "Guest".
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Comment content is required.'],
      trim: true,
      minlength: [1, 'Comment cannot be empty.'],
      maxlength: [1200, 'Comment cannot exceed 1200 characters.'],
    },
    isAnonymous: {
      type: Boolean,
      default: false,
      index: true,
    },
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ post: 1, createdAt: 1 });
commentSchema.index({ user: 1, isAnonymous: 1, createdAt: -1 });

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;
