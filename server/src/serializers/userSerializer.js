import { ANONYMOUS_AUTHOR } from '../constants/index.js';

export const serializeSelfUser = (user) => {
  if (!user) return null;

  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    avatar: user.avatar,
    bio: user.bio || '',
    skills: Array.isArray(user.skills) ? user.skills : [],
    interests: Array.isArray(user.interests) ? user.interests : [],
    githubUrl: user.githubUrl || '',
    linkedinUrl: user.linkedinUrl || '',
    termsVersion: user.termsVersion,
    termsAcceptedAt: user.termsAcceptedAt,
    createdAt: user.createdAt,
  };
};

export const serializePublicUser = (user) => {
  if (!user) return null;

  return {
    id: String(user._id),
    name: user.fullName,
    fullName: user.fullName,
    avatar: user.avatar,
    bio: user.bio || '',
    skills: Array.isArray(user.skills) ? user.skills : [],
    interests: Array.isArray(user.interests) ? user.interests : [],
    githubUrl: user.githubUrl || '',
    linkedinUrl: user.linkedinUrl || '',
    createdAt: user.createdAt,
  };
};

export const serializePublicAuthor = (user, isAnonymous = false) => {
  if (isAnonymous) {
    return {
      name: ANONYMOUS_AUTHOR.name,
      avatar: ANONYMOUS_AUTHOR.avatar,
    };
  }

  if (!user) {
    return {
      name: 'Deleted User',
      avatar: ANONYMOUS_AUTHOR.avatar,
    };
  }

  return {
    id: String(user._id),
    name: user.fullName,
    avatar: user.avatar,
  };
};

export const serializeAdminUser = (user) => {
  if (!user) return null;

  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    statusReason: user.statusReason || '',
    avatar: user.avatar,
    termsVersion: user.termsVersion,
    termsAcceptedAt: user.termsAcceptedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
