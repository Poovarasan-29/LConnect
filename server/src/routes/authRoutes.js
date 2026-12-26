import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  resetPassword,
  sendSignupOtp,
  signup,
} from '../controllers/authController.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { validateRequest } from '../middlewares/validate.js';
import { requireAuth, verifyCsrf } from '../middlewares/auth.js';
import {
  forgotPasswordValidator,
  loginValidator,
  resetPasswordValidator,
  sendSignupOtpValidator,
  signupValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/signup/send-otp', authLimiter, sendSignupOtpValidator, validateRequest, sendSignupOtp);
router.post('/signup', authLimiter, signupValidator, validateRequest, signup);
router.post('/login', authLimiter, loginValidator, validateRequest, login);
router.post('/logout', verifyCsrf, logout);
router.get('/me', requireAuth, getMe);
router.post(
  '/forgot-password',
  authLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPassword
);
router.post(
  '/reset-password',
  authLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPassword
);

export default router;
