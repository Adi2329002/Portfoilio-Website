import { config } from './config.js';
import { logger } from './logger.js';
import { db } from './db.js';
import { verifyMailer } from './mailer.js';
import { createApp } from './app.js';

const app = createApp();

const server = app.listen(config.PORT, () => {
  logger.info({ port: config.PORT, env: config.NODE_ENV }, 'contact-api listening');
});

// Check the Gmail login once at startup so a wrong app password shows up in
// the logs immediately, not on the first real message.
verifyMailer()
  .then(() => logger.info('SMTP login ok'))
  .catch((err) => logger.error({ err }, 'SMTP login failed: check SMTP_USER / SMTP_PASS'));

function shutdown(signal) {
  logger.info({ signal }, 'shutting down');
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
