import rateLimit from 'express-rate-limit';

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
      code: 'RATE_LIMITED',
    },
  });

export const globalLimiter = createLimiter(
  15 * 60 * 1000,
  300,
  'Too many requests from this IP. Please try again later.'
);

export const authLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  'Too many authentication attempts. Please wait 15 minutes and try again.'
);

export const writeLimiter = createLimiter(
  1 * 60 * 1000,
  40,
  'You are sending requests too quickly. Please slow down.'
);
