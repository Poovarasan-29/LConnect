import { ANONYMOUS_AUTHOR } from '../constants/index.js';

// Older accounts stored 'public'/'private'. Normalise them to the current three-way choice.
export const normalizeVisibility = (value) => {
  if (value === 'public' || !value) return 'everyone';
  if (value === 'private') return 'trusted';
  return ['everyone', 'trusted', 'nobody'].includes(value) ? value : 'everyone';
};

export const serializeSelfUser = (user) => user ? ({
  id: String(user._id), fullName: user.fullName, email: user.email, role: user.role,
  status: user.status, avatar: user.avatar, bio: user.bio || '',
  skills: Array.isArray(user.skills) ? user.skills : [], interests: Array.isArray(user.interests) ? user.interests : [],
  githubUrl: user.githubUrl || '', linkedinUrl: user.linkedinUrl || '',
  profileVisibility: normalizeVisibility(user.profileVisibility),
  connectionsVisibility: normalizeVisibility(user.connectionsVisibility),
  termsVersion: user.termsVersion, termsAcceptedAt: user.termsAcceptedAt, createdAt: user.createdAt,
}) : null;

export const serializePublicUser = (user) => user ? ({
  id: String(user._id), name: user.fullName, fullName: user.fullName, avatar: user.avatar,
  bio: user.bio || '', skills: Array.isArray(user.skills) ? user.skills : [],
  interests: Array.isArray(user.interests) ? user.interests : [], githubUrl: user.githubUrl || '',
  linkedinUrl: user.linkedinUrl || '', createdAt: user.createdAt,
}) : null;

export const serializePublicAuthor = (user, hidden = false) => hidden ? { name: ANONYMOUS_AUTHOR.name, avatar: ANONYMOUS_AUTHOR.avatar } : user ? {
  id: String(user._id), name: user.fullName, avatar: user.avatar,
} : { name: 'Deleted User', avatar: ANONYMOUS_AUTHOR.avatar };

export const serializeAdminUser = (user) => user ? ({
  id: String(user._id), fullName: user.fullName, email: user.email, role: user.role, status: user.status,
  statusReason: user.statusReason || '', avatar: user.avatar, termsVersion: user.termsVersion,
  termsAcceptedAt: user.termsAcceptedAt, createdAt: user.createdAt, updatedAt: user.updatedAt,
}) : null;
