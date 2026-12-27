import { body, param } from 'express-validator';
import { ALLOWED_GROUP_COVERS, GROUP_CATEGORIES } from '../models/Group.js';

export const createGroupValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Group name is required.')
    .isLength({ min: 3, max: 80 })
    .withMessage('Group name must be between 3 and 80 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ min: 10, max: 800 })
    .withMessage('Description must be between 10 and 800 characters.'),
  body('category').isIn(GROUP_CATEGORIES).withMessage('Please select a valid category.'),
  body('coverImage').optional().isIn(ALLOWED_GROUP_COVERS).withMessage('Invalid group cover image.'),
  body('visibility').optional().isIn(['public', 'private']).withMessage('Visibility must be public or private.'),
];

export const updateGroupValidator = [
  param('id').isMongoId().withMessage('Invalid group ID.'),
  body('name').optional().trim().isLength({ min: 3, max: 80 }),
  body('description').optional().trim().isLength({ min: 10, max: 800 }),
  body('category').optional().isIn(GROUP_CATEGORIES),
  body('coverImage').optional().isIn(ALLOWED_GROUP_COVERS),
  body('visibility').optional().isIn(['public', 'private']),
];

export const groupIdValidator = [param('id').isMongoId().withMessage('Invalid group ID.')];

export const membershipActionValidator = [
  param('id').isMongoId().withMessage('Invalid group ID.'),
  param('userId').isMongoId().withMessage('Invalid user ID.'),
  body('action').isIn(['approve', 'reject']).withMessage('Action must be approve or reject.'),
];

export const memberRoleValidator = [
  param('id').isMongoId().withMessage('Invalid group ID.'),
  param('userId').isMongoId().withMessage('Invalid user ID.'),
  body('role').isIn(['member', 'moderator', 'admin']).withMessage('Choose a valid member role.'),
];

export const leaveGroupValidator = [
  param('id').isMongoId().withMessage('Invalid group ID.'),
  body('transferToUserId').optional({ values: 'null' }).isMongoId().withMessage('Invalid new owner.'),
  body('deleteGroup').optional().isBoolean(),
];
