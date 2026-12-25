import { rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/errors.js';

const limiter = (windowMin: number, limit: number, extra = {}) =>
  rateLimit({ windowMs: windowMin * 60_000, limit, standardHeaders: 'draft-8', legacyHeaders: false, ...extra, handler: () => { throw new AppError(429, 'rate_limited', 'Too many requests, try again later'); } });

export const apiLimiter = limiter(5, 600);
export const loginLimiter = limiter(15, 10, { skipSuccessfulRequests: true });
export const refreshLimiter = limiter(15, 120);
export const contactLimiter = limiter(60, 6);
export const uploadLimiter = limiter(10, 80);
