import { body, param, query } from 'express-validator';
import { POST_TYPES, REPORT_CATEGORIES } from '../constants/index.js';
import { ALLOWED_AVATARS } from '../models/User.js';

const isSafeUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const createPostValidator = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Post content is required.')
    .isLength({ min: 5, max: 3000 })
    .withMessage('Post content must be between 5 and 3000 characters.'),
  body('postType')
    .optional()
    .isIn(POST_TYPES)
    .withMessage('Please select a valid post type.'),
  body('externalUrl')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 400 })
    .custom((val) => {
      if (!val) return true;
      if (!isSafeUrl(val)) throw new Error('External URL must start with http:// or https://');
      return true;
    }),
  body('hashtags')
    .optional()
    .isArray({ max: 8 })
    .withMessage('You can add up to 8 hashtags.'),
  body('isAnonymous').optional().isBoolean().withMessage('isAnonymous must be a boolean.'),
  body('visibility').optional().isIn(['public', 'connections', 'private']).withMessage('Select a valid visibility.'),
];

export const updatePostValidator = [
  param('id').isMongoId().withMessage('Invalid post ID.'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Post content is required.')
    .isLength({ min: 5, max: 3000 })
    .withMessage('Post content must be between 5 and 3000 characters.'),
  body('postType').optional().isIn(POST_TYPES).withMessage('Please select a valid post type.'),
  body('externalUrl')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 400 })
    .custom((val) => {
      if (!val) return true;
      if (!isSafeUrl(val)) throw new Error('External URL must start with http:// or https://');
      return true;
    }),
  body('hashtags').optional().isArray({ max: 8 }),
  body('isAnonymous').optional().isBoolean(),
  body('visibility').optional().isIn(['public', 'connections', 'private']).withMessage('Select a valid visibility.'),
];

export const listPostsValidator = [
  query('filter').optional().isIn(['for_you', 'following', 'latest', 'popular']),
  query('page').optional().isInt({ min: 1, max: 1000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 30 }).toInt(),
  query('hashtag').optional().isString().trim().isLength({ max: 40 }),
  query('search').optional().isString().trim().isLength({ max: 80 }),
];

export const postIdValidator = [param('id').isMongoId().withMessage('Invalid post ID.')];

export const createCommentValidator = [
  param('id').isMongoId().withMessage('Invalid post ID.'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment cannot be empty.')
    .isLength({ min: 1, max: 1200 })
    .withMessage('Comment cannot exceed 1200 characters.'),
  body('isAnonymous').optional().isBoolean(),
  body('parentCommentId').optional({ values: 'null' }).isMongoId(),
];

export const reactionValidator = [
  param('id').isMongoId().withMessage('Invalid post ID.'),
  body('reaction').isIn(['like', 'love', 'celebrate', 'insightful', 'funny']).withMessage('Select a supported reaction.'),
  body('isAnonymous').optional().isBoolean(),
];

export const updateCommentValidator = [
  param('id').isMongoId().withMessage('Invalid comment ID.'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment cannot be empty.')
    .isLength({ min: 1, max: 1200 })
    .withMessage('Comment cannot exceed 1200 characters.'),
];

export const commentIdValidator = [param('id').isMongoId().withMessage('Invalid comment ID.')];

export const reportPostValidator = [
  param('id').isMongoId().withMessage('Invalid post ID.'),
  body('category').isIn(REPORT_CATEGORIES).withMessage('Select a valid report category.'),
  body('reason').optional().isString().trim().isLength({ max: 1000 }),
];

export const userIdValidator = [param('id').isMongoId().withMessage('Invalid user ID.')];

export const updateProfileValidator = [
  // Optional so privacy-only updates from Settings do not require resending the whole profile.
  body('fullName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters.'),
  body('bio').optional().isString().trim().isLength({ max: 400 }),
  body('skills').optional().isArray({ max: 20 }),
  body('interests').optional().isArray({ max: 20 }),
  body('githubUrl')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 250 })
    .custom((val) => {
      if (!val) return true;
      if (!isSafeUrl(val)) throw new Error('GitHub URL must start with http:// or https://');
      return true;
    }),
  body('linkedinUrl')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 250 })
    .custom((val) => {
      if (!val) return true;
      if (!isSafeUrl(val)) throw new Error('LinkedIn URL must start with http:// or https://');
      return true;
    }),
  body('avatar').optional().isIn(ALLOWED_AVATARS).withMessage('Please select a valid predefined avatar.'),
  body('profileVisibility').optional().isIn(['everyone', 'trusted', 'nobody', 'public', 'private']),
  body('connectionsVisibility').optional().isIn(['everyone', 'trusted', 'nobody']),
];
