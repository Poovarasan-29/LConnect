import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { COOKIE_NAMES } from '../constants/index.js';
import { AppError } from './AppError.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const ensureJwtSecret = () => {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    throw new AppError(
      'Server authentication secret is not properly configured.',
      500,
      null,
      'AUTH_CONFIG_ERROR'
    );
  }
  return env.jwtSecret;
};

export const signAuthToken = (user) => {
  const secret = ensureJwtSecret();
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      tokenVersion: user.tokenVersion || 0,
    },
    secret,
    {
      expiresIn: env.jwtExpiresIn,
      issuer: 'lconnect-api',
      audience: 'lconnect-client',
    }
  );
};

export const verifyAuthToken = (token) => {
  const secret = ensureJwtSecret();
  return jwt.verify(token, secret, {
    issuer: 'lconnect-api',
    audience: 'lconnect-client',
  });
};

export const generateRandomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

export const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');

const getCookieOptions = () => ({
  // Render hosts the client and API on different origins. Cross-site cookies
  // require SameSite=None and Secure in production.
  sameSite: env.isProduction ? 'none' : 'lax',
  secure: env.isProduction,
  path: '/',
});

export const setAuthCookies = (res, token) => {
  const csrfToken = generateRandomToken(24);
  const baseOptions = {
    ...getCookieOptions(),
    maxAge: SEVEN_DAYS_MS,
  };

  res.cookie(COOKIE_NAMES.AUTH_TOKEN, token, {
    ...baseOptions,
    httpOnly: true,
  });

  res.cookie(COOKIE_NAMES.CSRF_TOKEN, csrfToken, {
    ...baseOptions,
    httpOnly: false,
  });

  // A frontend on another origin cannot read the API domain's cookies.
  // Expose the token so it can still send the double-submit CSRF header.
  res.set('X-CSRF-Token', csrfToken);

  return csrfToken;
};

export const clearAuthCookies = (res) => {
  const baseOptions = getCookieOptions();

  res.clearCookie(COOKIE_NAMES.AUTH_TOKEN, { ...baseOptions, httpOnly: true });
  res.clearCookie(COOKIE_NAMES.CSRF_TOKEN, { ...baseOptions, httpOnly: false });
};
