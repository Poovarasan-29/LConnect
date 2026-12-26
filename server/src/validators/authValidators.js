import { body } from 'express-validator';
import { PASSWORD_POLICY } from '../constants/index.js';

const passwordRules = (field = 'password') =>
  body(field)
    .isString()
    .withMessage('Password must be text.')
    .isLength({ min: PASSWORD_POLICY.MIN_LENGTH, max: PASSWORD_POLICY.MAX_LENGTH })
    .withMessage('Password must be between 8 and 16 characters.')
    .matches(PASSWORD_POLICY.PATTERN)
    .withMessage(PASSWORD_POLICY.MESSAGE);

const emailRules = () =>
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .isLength({ max: 120 })
    .withMessage('Email address cannot exceed 120 characters.');

export const signupValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),
  emailRules(),
  passwordRules('password'),
  body('confirmPassword')
    .isString()
    .withMessage('Confirm password is required.')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match.');
      }
      return true;
    }),
  body('otp')
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Enter the 6-digit verification code sent to your email.'),
  body('acceptedTerms')
    .custom((value) => value === true || value === 'true')
    .withMessage('You must accept the Terms and Conditions, Privacy Policy, and Community Guidelines.'),
];

export const loginValidator = [
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.'),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required.'),
  body('portal')
    .optional()
    .isIn(['user', 'admin'])
    .withMessage('Invalid login portal.'),
];

export const sendSignupOtpValidator = [emailRules()];

export const forgotPasswordValidator = [emailRules()];

export const resetPasswordValidator = [
  body('token')
    .trim()
    .notEmpty()
    .withMessage('Password reset token is required.')
    .isLength({ min: 32, max: 128 })
    .withMessage('Invalid password reset token.'),
  passwordRules('password'),
  body('confirmPassword')
    .isString()
    .withMessage('Confirm password is required.')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match.');
      }
      return true;
    }),
];
