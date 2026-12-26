import { ANONYMOUS_AUTHOR } from '../constants/index.js';

export const serializeSelfUser = (user) => user ? ({
  id: String(user._id), fullName: user.fullName, email: user.email, role: user.role,
  status: user.status, avatar: user.avatar, bio: user.bio || '',
  skills: Array.isArray(user.skills) ? user.skills : [], interests: Array.isArray(user.interests) ? user.interests : [],
  githubUrl: user.githubUrl || '', linkedinUrl: user.linkedinUrl || '',
  profileVisibility: user.profileVisibility || 'public', trustedViewerAccess: user.trustedViewerAccess !== false,
  connectionsVisibility: user.connectionsVisibility || 'everyone',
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
