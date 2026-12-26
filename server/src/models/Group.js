import mongoose from 'mongoose';

export const GROUP_CATEGORIES = Object.freeze([
  'MERN Stack',
  'Java Programming',
  'DevOps Community',
  'Artificial Intelligence',
  'Data Structures & Algorithms',
  'Competitive Programming',
  'System Design',
  'Cybersecurity',
  'Web Development',
  'General Learning',
]);

export const ALLOWED_GROUP_COVERS = Object.freeze([
  '/covers/mern.svg',
  '/covers/devops.svg',
  '/covers/ai.svg',
  '/covers/dsa.svg',
]);

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required.'],
      trim: true,
      minlength: [3, 'Group name must be at least 3 characters.'],
      maxlength: [80, 'Group name cannot exceed 80 characters.'],
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Group description is required.'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters.'],
      maxlength: [800, 'Description cannot exceed 800 characters.'],
    },
    category: {
      type: String,
      enum: GROUP_CATEGORIES,
      required: true,
      index: true,
    },
    coverImage: {
      type: String,
      enum: ALLOWED_GROUP_COVERS,
      default: ALLOWED_GROUP_COVERS[0],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
      index: true,
    },
    memberCount: {
      type: Number,
      default: 1,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

groupSchema.index({ createdAt: -1 });
groupSchema.index({ memberCount: -1 });

const Group = mongoose.model('Group', groupSchema);

export default Group;
