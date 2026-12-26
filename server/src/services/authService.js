import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import { ACCOUNT_STATUS, AUDIT_ACTIONS, ROLES, TERMS_VERSION } from '../constants/index.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { generateRandomToken, hashToken, signAuthToken } from '../utils/tokens.js';
import { sendEmail } from '../utils/email.js';
import { buildPasswordResetTemplate } from '../templates/passwordResetTemplate.js';
import { recordAuditLog } from './auditService.js';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_TTL_MINUTES = 15;

export const registerUser = async ({ fullName, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({ email: normalizedEmail }).lean();
  if (existing) {
    throw new AppError(
      'An account with this email address already exists.',
      409,
      [{ field: 'email', message: 'Email is already registered.' }],
      'EMAIL_EXISTS'
    );
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    role: ROLES.USER,
    status: ACCOUNT_STATUS.ACTIVE,
    termsVersion: TERMS_VERSION,
    termsAcceptedAt: new Date(),
  });

  const token = signAuthToken(user);
  return { user, token };
};

export const authenticateUser = async ({ email, password, portal = 'user' }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    if (portal === 'admin') {
      await recordAuditLog({
        action: AUDIT_ACTIONS.ADMIN_LOGIN_FAILED,
        targetType: 'auth',
        metadata: { email: normalizedEmail, reason: 'user_not_found' },
      });
    }
    throw new AppError('Invalid email or password.', 401, null, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    if (portal === 'admin' || user.role === ROLES.ADMIN) {
      await recordAuditLog({
        adminId: user.role === ROLES.ADMIN ? user._id : null,
        action: AUDIT_ACTIONS.ADMIN_LOGIN_FAILED,
        targetType: 'auth',
        targetId: String(user._id),
        metadata: { email: normalizedEmail, reason: 'wrong_password' },
      });
    }
    throw new AppError('Invalid email or password.', 401, null, 'INVALID_CREDENTIALS');
  }

  if (portal === 'admin' && user.role !== ROLES.ADMIN) {
    await recordAuditLog({
      action: AUDIT_ACTIONS.ADMIN_LOGIN_FAILED,
      targetType: 'auth',
      targetId: String(user._id),
      metadata: { email: normalizedEmail, reason: 'not_admin' },
    });
    throw new AppError('Administrator access is required for this portal.', 403, null, 'ADMIN_ONLY');
  }

  if (user.status === ACCOUNT_STATUS.SUSPENDED) {
    throw new AppError(
      'Your account is currently suspended. Please contact platform support.',
      403,
      null,
      'ACCOUNT_SUSPENDED'
    );
  }

  if (user.status === ACCOUNT_STATUS.BLOCKED) {
    throw new AppError(
      'Your account has been blocked for violating platform policies.',
      403,
      null,
      'ACCOUNT_BLOCKED'
    );
  }

  if (user.role === ROLES.ADMIN) {
    await recordAuditLog({
      adminId: user._id,
      action: AUDIT_ACTIONS.ADMIN_LOGIN,
      targetType: 'auth',
      targetId: String(user._id),
      metadata: { portal },
    });
  }

  const token = signAuthToken(user);
  return { user, token };
};

export const requestPasswordReset = async ({ email }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  // Generic response path to prevent email enumeration.
  if (!user || user.status !== ACCOUNT_STATUS.ACTIVE) {
    return { sent: false };
  }

  // Invalidate any previous unused reset tokens for this user.
  await PasswordResetToken.deleteMany({ user: user._id, usedAt: null });

  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);

  await PasswordResetToken.create({
    user: user._id,
    tokenHash,
    expiresAt,
  });

  const resetUrl = `${env.clientUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;
  const template = buildPasswordResetTemplate({
    fullName: user.fullName,
    resetUrl,
    expiresMinutes: RESET_TOKEN_TTL_MINUTES,
  });

  try {
    await sendEmail({
      to: user.email,
      ...template,
    });
  } catch (error) {
    // Log safely without leaking secrets or reset token.
    console.error(`[PasswordReset] Email delivery failed: ${error.message}`);
  }

  return { sent: true };
};

export const resetPasswordWithToken = async ({ token, password }) => {
  const tokenHash = hashToken(token);
  const now = new Date();

  const resetRecord = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: now },
  });

  if (!resetRecord) {
    throw new AppError(
      'This password reset link is invalid or has expired. Please request a new one.',
      400,
      null,
      'RESET_TOKEN_INVALID'
    );
  }

  const user = await User.findById(resetRecord.user).select('+passwordHash');
  if (!user) {
    throw new AppError('Account not found for this reset token.', 404, null, 'ACCOUNT_MISSING');
  }

  user.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  // Invalidate all existing JWT sessions immediately.
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();

  resetRecord.usedAt = now;
  await resetRecord.save();
  await PasswordResetToken.deleteMany({ user: user._id, _id: { $ne: resetRecord._id } });

  return { reset: true };
};
