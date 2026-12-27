import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookies, setAuthCookies } from '../utils/tokens.js';
import { serializeSelfUser } from '../serializers/userSerializer.js';
import {
  authenticateUser,
  registerUser,
  requestPasswordReset,
  sendRegistrationOtp,
  resetPasswordWithToken,
} from '../services/authService.js';

export const sendSignupOtp = asyncHandler(async (req, res) => {
  const result = await sendRegistrationOtp({ email: req.body.email });
  return sendSuccess(res, 200, 'Verification code sent to your email.', result);
});

export const signup = asyncHandler(async (req, res) => {
  const { fullName, email, password, otp } = req.body;
  const { user, token } = await registerUser({ fullName, email, password, otp });

  setAuthCookies(res, token);

  return sendSuccess(res, 201, 'Account created successfully. Welcome to LConnect!', {
    user: serializeSelfUser(user),
    // Fallback for browsers that reject cross-site cookies (client and API on
    // different sites). Sent to the authenticated caller only, over HTTPS.
    token,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, portal } = req.body;
  const { user, token } = await authenticateUser({ email, password, portal });

  setAuthCookies(res, token);

  return sendSuccess(res, 200, 'Signed in successfully.', {
    user: serializeSelfUser(user),
    // Fallback for browsers that reject cross-site cookies (client and API on
    // different sites). Sent to the authenticated caller only, over HTTPS.
    token,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookies(res);
  return sendSuccess(res, 200, 'Signed out successfully.');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Authenticated session active.', {
    user: serializeSelfUser(req.user),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await requestPasswordReset({ email: req.body.email });

  return sendSuccess(
    res,
    200,
    'If an active account matches that email address, a password reset link has been sent.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  await resetPasswordWithToken({ token, password });

  clearAuthCookies(res);

  return sendSuccess(
    res,
    200,
    'Your password has been reset. Please sign in with your new password.'
  );
});
