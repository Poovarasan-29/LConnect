import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, null, 'NOT_FOUND'));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.isOperational ? err.message : 'An unexpected server error occurred.';
  let code = err.code || (statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path} value.`;
    code = 'INVALID_ID';
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    statusCode = 409;
    message = `A record with this ${field} already exists.`;
    code = 'DUPLICATE_KEY';
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed.';
    code = 'VALIDATION_ERROR';
    details = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication session. Please log in again.';
    code = 'INVALID_TOKEN';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please log in again.';
    code = 'TOKEN_EXPIRED';
  }

  // CORS rejection
  if (err.message === 'CORS_NOT_ALLOWED') {
    statusCode = 403;
    message = 'Request origin is not permitted by CORS policy.';
    code = 'CORS_ERROR';
  }

  // Safe server-side error logging (never log credentials, cookies, or tokens)
  if (statusCode >= 500) {
    console.error(`[${new Date().toISOString()}] ${err.name || 'Error'}: ${err.message}`);
    if (!env.isProduction && err.stack) {
      console.error(err.stack);
    }
  }

  const response = {
    success: false,
    message,
    code,
  };

  if (details) {
    response.details = details;
  }

  return res.status(statusCode).json(response);
};
