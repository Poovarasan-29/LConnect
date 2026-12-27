import crypto from 'crypto';
import User from '../models/User.js';
import { ACCOUNT_STATUS, COOKIE_NAMES } from '../constants/index.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookies, verifyAuthToken } from '../utils/tokens.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const safeEquals = (a, b) => {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const readBearerToken = (req) => {
  const header = req.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
};

export const verifyCsrf = (req, _res, next) => {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // A Bearer token is attached explicitly by our own client code and is never
  // sent automatically by the browser, so such requests cannot be forged
  // cross-site and have no readable cookie pair to double-submit.
  if (!req.cookies?.[COOKIE_NAMES.AUTH_TOKEN] && readBearerToken(req)) {
    return next();
  }

  const csrfCookie = req.cookies?.[COOKIE_NAMES.CSRF_TOKEN];
  const csrfHeader = req.get('X-CSRF-Token');

  if (!csrfCookie || !csrfHeader || !safeEquals(csrfCookie, csrfHeader)) {
    return next(
      new AppError(
        'Invalid or missing security token. Please refresh the page and try again.',
        403,
        null,
        'CSRF_INVALID'
      )
    );
  }

  return next();
};

const loadActiveUser = async (req) => {
  // Preferred: HttpOnly cookie (same-site deployments).
  // Fallback: Authorization: Bearer <token>, required when the browser blocks
  // third-party cookies and the API is hosted on a different site.
  const token = req.cookies?.[COOKIE_NAMES.AUTH_TOKEN] || readBearerToken(req);
  if (!token) {
    return { error: new AppError('Authentication required. Please log in.', 401, null, 'AUTH_REQUIRED') };
  }

  const decoded = verifyAuthToken(token);
  const user = await User.findById(decoded.sub);

  if (!user) {
    return {
      clearCookies: true,
      error: new AppError('Your account could not be found. Please log in again.', 401, null, 'ACCOUNT_MISSING'),
    };
  }

  if ((user.tokenVersion || 0) !== (decoded.tokenVersion || 0)) {
    return {
      clearCookies: true,
      error: new AppError('Your session has been invalidated. Please log in again.', 401, null, 'SESSION_REVOKED'),
    };
  }

  if (user.status === ACCOUNT_STATUS.SUSPENDED) {
    return {
      clearCookies: true,
      error: new AppError('Your account is currently suspended.', 403, null, 'ACCOUNT_SUSPENDED'),
    };
  }

  if (user.status === ACCOUNT_STATUS.BLOCKED) {
    return {
      clearCookies: true,
      error: new AppError('Your account has been blocked by an administrator.', 403, null, 'ACCOUNT_BLOCKED'),
    };
  }

  return { user };
};

export const requireAuth = asyncHandler(async (req, res, next) => {
  const { user, error, clearCookies } = await loadActiveUser(req);

  if (clearCookies) {
    clearAuthCookies(res);
  }

  if (error) {
    return next(error);
  }

  req.user = user;
  return next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[COOKIE_NAMES.AUTH_TOKEN] || readBearerToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const { user } = await loadActiveUser(req);
    req.user = user || null;
  } catch {
    req.user = null;
  }

  return next();
});

export const requireRole = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401, null, 'AUTH_REQUIRED'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('You do not have permission to access this resource.', 403, null, 'FORBIDDEN'));
  }

  return next();
};
