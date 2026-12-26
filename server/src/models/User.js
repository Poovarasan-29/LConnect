import mongoose from 'mongoose';
import { ACCOUNT_STATUS, ROLES, TERMS_VERSION } from '../constants/index.js';

export const ALLOWED_AVATARS = Object.freeze([
  '/avatars/avatar-1.svg', '/avatars/avatar-2.svg', '/avatars/avatar-3.svg',
  '/avatars/avatar-4.svg', '/avatars/avatar-5.svg', '/avatars/avatar-6.svg',
]);

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: [true, 'Full name is required.'], trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.USER },
  status: { type: String, enum: Object.values(ACCOUNT_STATUS), default: ACCOUNT_STATUS.ACTIVE },
  statusReason: { type: String, trim: true, maxlength: 300, default: '' },
  avatar: { type: String, enum: ALLOWED_AVATARS, default: ALLOWED_AVATARS[0] },
  bio: { type: String, trim: true, maxlength: 400, default: '' },
  skills: { type: [String], default: [] },
  interests: { type: [String], default: [] },
  githubUrl: { type: String, trim: true, maxlength: 250, default: '' },
  linkedinUrl: { type: String, trim: true, maxlength: 250, default: '' },
  // 'everyone' | 'trusted' (people the owner follows) | 'nobody' (only the owner).
  // 'public'/'private' are accepted legacy values from earlier releases and normalised on read.
  profileVisibility: { type: String, enum: ['everyone', 'trusted', 'nobody', 'public', 'private'], default: 'everyone', index: true },
  connectionsVisibility: { type: String, enum: ['everyone', 'trusted', 'nobody'], default: 'everyone' },
  termsVersion: { type: String, required: true, default: TERMS_VERSION },
  termsAcceptedAt: { type: Date, required: true },
  tokenVersion: { type: Number, default: 0 },
}, { timestamps: true });

userSchema.index({ role: 1, status: 1 });
userSchema.index({ fullName: 'text' });
const User = mongoose.model('User', userSchema);
export default User;
