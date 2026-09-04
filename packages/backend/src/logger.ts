import { pino } from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  base: { app: 'outreachos' },
  redact: {
    paths: ['req.headers.authorization', 'password', 'apiKey', '*.apiKey'],
    censor: '[REDACTED]',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});