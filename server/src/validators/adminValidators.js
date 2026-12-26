import { body, param } from 'express-validator';
import { ACCOUNT_STATUS } from '../constants/index.js';

export const mongoIdParam = [param('id').isMongoId().withMessage('Invalid resource ID.')];

export const updateUserStatusValidator = [
  param('id').isMongoId().withMessage('Invalid user ID.'),
  body('status')
    .isIn(Object.values(ACCOUNT_STATUS))
    .withMessage('Status must be active, suspended, or blocked.'),
  body('reason')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Reason cannot exceed 300 characters.'),
];

export const revealAuthorValidator = [
  param('id').isMongoId().withMessage('Invalid content ID.'),
  body('reason')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Reason cannot exceed 300 characters.'),
];

export const moderationReasonValidator = [
  param('id').isMongoId().withMessage('Invalid resource ID.'),
  body('reason')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Reason cannot exceed 300 characters.'),
];

export const reviewReportValidator = [
  param('id').isMongoId().withMessage('Invalid report ID.'),
  body('status')
    .isIn(['resolved', 'dismissed'])
    .withMessage('Report status must be resolved or dismissed.'),
  body('resolutionNote')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 500 }),
];
