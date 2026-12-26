import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

export const validateRequest = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const details = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param || 'field',
    message: err.msg,
  }));

  return next(new AppError(details[0]?.message || 'Validation failed.', 400, details, 'VALIDATION_ERROR'));
};
