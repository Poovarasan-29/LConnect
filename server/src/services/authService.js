import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import PasswordResetToken from '../models/PasswordResetToken.js';
import EmailVerificationOtp from '../models/EmailVerificationOtp.js';
import { ACCOUNT_STATUS, AUDIT_ACTIONS, ROLES, TERMS_VERSION } from '../constants/index.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { generateRandomToken, hashToken, signAuthToken } from '../utils/tokens.js';
import { sendEmail } from '../utils/email.js';
import { buildPasswordResetTemplate } from '../templates/passwordResetTemplate.js';
import { buildRegistrationOtpTemplate } from '../templates/registrationOtpTemplate.js';
import { recordAuditLog } from './auditService.js';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_TTL_MINUTES = 15;
const SIGNUP_OTP_TTL_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

export const sendRegistrationOtp = async ({ email }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.exists({ email: normalizedEmail });
  if (existing) {
    throw new AppError(
      'An account with this email address already exists.',
      409,
      [{ field: 'email', message: 'Email is already registered.' }],
      'EMAIL_EXISTS'
    );
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const otpHash = hashToken(`${normalizedEmail}:${otp}`);
  const expiresAt = new Date(Date.now() + SIGNUP_OTP_TTL_MINUTES * 60 * 1000);
  await EmailVerificationOtp.findOneAndUpdate(
    { email: normalizedEmail },
    { otpHash, expiresAt, attempts: 0 },
    { upsert: true, runValidators: true }
  );

  try {
    const result = await sendEmail({
      to: normalizedEmail,
      ...buildRegistrationOtpTemplate({ otp, expiresMinutes: SIGNUP_OTP_TTL_MINUTES }),
    });
    if (!result.delivered) {
      throw new AppError(
        'Email delivery is not configured. Add valid SMTP settings and try again.',
        503,
        null,
        'EMAIL_NOT_CONFIGURED'
      );
    }
  } catch (error) {
    await EmailVerificationOtp.deleteOne({ email: normalizedEmail });
    if (error instanceof AppError) throw error;
    console.error(`[SignupOtp] Email delivery failed: ${error.message}`);
    throw new AppError(
      'We could not send the verification code. Please try again shortly.',
      503,
      null,
      'EMAIL_DELIVERY_FAILED'
    );
  }

  return { sent: true, expiresMinutes: SIGNUP_OTP_TTL_MINUTES };
};

export const registerUser = async ({ fullName, email, password, otp }) => {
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

  const verification = await EmailVerificationOtp.findOne({
    email: normalizedEmail,
    expiresAt: { $gt: new Date() },
  }).select('+otpHash');

  if (!verification || verification.attempts >= MAX_OTP_ATTEMPTS) {
    throw new AppError(
      'The verification code is invalid or expired. Request a new code.',
      400,
      [{ field: 'otp', message: 'Invalid or expired verification code.' }],
      'OTP_INVALID'
    );
  }

  const expectedHash = hashToken(`${normalizedEmail}:${otp}`);
  const providedBuffer = Buffer.from(expectedHash, 'hex');
  const storedBuffer = Buffer.from(verification.otpHash, 'hex');
  const otpMatches =
    providedBuffer.length === storedBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, storedBuffer);

  if (!otpMatches) {
    verification.attempts += 1;
    await verification.save();
    throw new AppError(
      'The verification code is incorrect.',
      400,
      [{ field: 'otp', message: 'Incorrect verification code.' }],
      'OTP_INVALID'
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

  await EmailVerificationOtp.deleteOne({ email: normalizedEmail });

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

  const tokenRecord = await PasswordResetToken.create({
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
    const result = await sendEmail({
      to: user.email,
      ...template,
    });
    if (!result.delivered) {
      throw new AppError(
        'Password reset email is not configured. Please contact support.',
        503,
        null,
        'EMAIL_NOT_CONFIGURED'
      );
    }
  } catch (error) {
    await PasswordResetToken.deleteOne({ _id: tokenRecord._id });
    if (error instanceof AppError) throw error;
    // Log safely without leaking secrets or the reset token.
    console.error(`[PasswordReset] Email delivery failed: ${error.message}`);
    throw new AppError(
      'We could not send the password reset email. Please try again shortly.',
      503,
      null,
      'EMAIL_DELIVERY_FAILED'
    );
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
