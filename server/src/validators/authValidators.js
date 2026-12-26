import { body } from 'express-validator';

const passwordRules = (field = 'password') =>
  body(field)
    .isString()
    .withMessage('Password must be text.')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be between 8 and 16 characters.');

export const signupValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .isLength({ max: 120 })
    .withMessage('Email address cannot exceed 120 characters.'),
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

export const forgotPasswordValidator = [
  body('email')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.'),
];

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
