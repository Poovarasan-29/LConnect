import { body, param, query } from 'express-validator';
import { LEARNING_CATEGORIES, LEARNING_VISIBILITY } from '../models/LearningEntry.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;

const isSafeUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const baseEntryFields = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Topic/title is required.')
    .isLength({ min: 3, max: 140 })
    .withMessage('Title must be between 3 and 140 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ min: 10, max: 3000 })
    .withMessage('Description must be between 10 and 3000 characters.'),
  body('category')
    .isIn(LEARNING_CATEGORIES)
    .withMessage('Please select a valid learning category.'),
  body('learningDate')
    .trim()
    .matches(DATE_REGEX)
    .withMessage('Learning date must be in YYYY-MM-DD format.'),
  body('timeSpentMinutes')
    .optional({ values: 'null' })
    .custom((val) => val === '' || val === null || (Number.isInteger(Number(val)) && Number(val) >= 1 && Number(val) <= 1440))
    .withMessage('Time spent must be a whole number between 1 and 1440 minutes.'),
  body('keyTakeaways')
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ max: 1500 })
    .withMessage('Key takeaways cannot exceed 1500 characters.'),
  body('referenceUrls')
    .optional()
    .isArray({ max: 5 })
    .withMessage('You can attach up to 5 reference URLs.')
    .custom((urls) => {
      for (const url of urls) {
        if (typeof url !== 'string' || !isSafeUrl(url.trim())) {
          throw new Error('Each reference URL must be a valid http:// or https:// URL.');
        }
      }
      return true;
    }),
  body('visibility')
    .optional()
    .isIn(LEARNING_VISIBILITY)
    .withMessage('Visibility must be private or public.'),
];

export const createLearningValidator = baseEntryFields;

export const updateLearningValidator = [
  param('id').isMongoId().withMessage('Invalid learning entry ID.'),
  ...baseEntryFields,
];

export const learningIdValidator = [
  param('id').isMongoId().withMessage('Invalid learning entry ID.'),
];

export const listLearningValidator = [
  query('page').optional().isInt({ min: 1, max: 1000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('category').optional().isIn(LEARNING_CATEGORIES),
  query('visibility').optional().isIn(LEARNING_VISIBILITY),
  query('date').optional().matches(DATE_REGEX),
  query('search').optional().isString().trim().isLength({ max: 80 }),
];

export const calendarValidator = [
  query('month')
    .optional()
    .matches(MONTH_REGEX)
    .withMessage('Month must be in YYYY-MM format.'),
];
