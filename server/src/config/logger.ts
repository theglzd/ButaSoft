import { pino } from 'pino';
import { isProd, isTest } from './env.js';

export const logger = pino({
  level: isTest ? 'silent' : isProd ? 'info' : 'warn',
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
});
