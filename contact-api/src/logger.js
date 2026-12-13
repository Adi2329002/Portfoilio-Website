import pino from 'pino';
import { config } from './config.js';

export const logger = pino({
  level: config.LOG_LEVEL,
  base: { service: 'contact-api' },
  // Never write secrets or visitor message content to logs.
  redact: ['req.headers.authorization', 'req.headers.cookie', 'message', 'email'],
  ...(config.NODE_ENV === 'development' && {
    transport: { target: 'pino-pretty', options: { colorize: true } },
  }),
});
