import mongoose from 'mongoose';
import { ACCOUNT_STATUS, ROLES, TERMS_VERSION } from '../constants/index.js';

export const ALLOWED_AVATARS = Object.freeze([
  '/avatars/avatar-1.svg',
  '/avatars/avatar-2.svg',
  '/avatars/avatar-3.svg',
  '/avatars/avatar-4.svg',
  '/avatars/avatar-5.svg',
  '/avatars/avatar-6.svg',
]);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters.'],
      maxlength: [80, 'Full name cannot exceed 80 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [120, 'Email address cannot exceed 120 characters.'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address.'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required.'],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.USER,
    },
    status: {
      type: String,
      enum: Object.values(ACCOUNT_STATUS),
      default: ACCOUNT_STATUS.ACTIVE,
    },
    statusReason: {
      type: String,
      trim: true,
      maxlength: [300, 'Status reason cannot exceed 300 characters.'],
      default: '',
    },
    avatar: {
      type: String,
      enum: ALLOWED_AVATARS,
      default: ALLOWED_AVATARS[0],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [400, 'Bio cannot exceed 400 characters.'],
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
      maxlength: [250, 'GitHub URL cannot exceed 250 characters.'],
      default: '',
    },
    linkedinUrl: {
      type: String,
      trim: true,
      maxlength: [250, 'LinkedIn URL cannot exceed 250 characters.'],
      default: '',
    },
    termsVersion: {
      type: String,
      required: true,
      default: TERMS_VERSION,
    },
    termsAcceptedAt: {
      type: Date,
      required: true,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1, status: 1 });
userSchema.index({ fullName: 'text' });

const User = mongoose.model('User', userSchema);

export default User;
