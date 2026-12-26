export const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  BLOCKED: 'blocked',
});

export const POST_TYPES = Object.freeze([
  'learning_update',
  'technical_knowledge',
  'question',
  'project_showcase',
  'resource_sharing',
  'achievement',
]);

export const REPORT_CATEGORIES = Object.freeze([
  'spam',
  'harassment',
  'inappropriate_content',
  'fraud',
  'copyright_violation',
  'other',
]);

// Only high-value administrative & sensitive operations are recorded in audit logs.
export const AUDIT_ACTIONS = Object.freeze({
  ADMIN_LOGIN: 'ADMIN_LOGIN',
  ADMIN_LOGIN_FAILED: 'ADMIN_LOGIN_FAILED',
  USER_SUSPENDED: 'USER_SUSPENDED',
  USER_BLOCKED: 'USER_BLOCKED',
  USER_REACTIVATED: 'USER_REACTIVATED',
  USER_DELETED: 'USER_DELETED',
  ANONYMOUS_POST_IDENTITY_REVEALED: 'ANONYMOUS_POST_IDENTITY_REVEALED',
  ANONYMOUS_COMMENT_IDENTITY_REVEALED: 'ANONYMOUS_COMMENT_IDENTITY_REVEALED',
  POST_DELETED_BY_ADMIN: 'POST_DELETED_BY_ADMIN',
  COMMENT_DELETED_BY_ADMIN: 'COMMENT_DELETED_BY_ADMIN',
  GROUP_DELETED_BY_ADMIN: 'GROUP_DELETED_BY_ADMIN',
  REPORT_RESOLVED: 'REPORT_RESOLVED',
  REPORT_DISMISSED: 'REPORT_DISMISSED',
});

export const TERMS_VERSION = '1.0.0';

export const ANONYMOUS_AUTHOR = Object.freeze({
  name: 'Guest',
  avatar: '/avatars/anonymous.svg',
});

export const COOKIE_NAMES = Object.freeze({
  AUTH_TOKEN: 'lconnect_token',
  CSRF_TOKEN: 'lconnect_csrf',
});
