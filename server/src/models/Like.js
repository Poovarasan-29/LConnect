import mongoose from 'mongoose';

export const REACTION_TYPES = Object.freeze(['like', 'love', 'celebrate', 'insightful', 'funny']);

const likeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true, index: true },
    reaction: { type: String, enum: REACTION_TYPES, default: 'like' },
    // A learner may hide their name from the "who reacted" list.
    isAnonymous: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// A learner may use each reaction once on a post and may combine different reactions.
likeSchema.index({ user: 1, post: 1, reaction: 1 }, { unique: true });

const Like = mongoose.model('Like', likeSchema);
export default Like;
