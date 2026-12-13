import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { config } from './config.js';
import { logger } from './logger.js';
import { pingDb } from './db.js';
import { contactRouter } from './routes/contact.js';
import { clientIp } from './util/client-ip.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());

  app.use(
    cors({
      origin: config.ALLOWED_ORIGINS,
      methods: ['POST'],
      allowedHeaders: ['Content-Type'],
      maxAge: 86_400,
    }),
  );

  // Broad safety net on top of the stricter per-route contact limit.
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      keyGenerator: (req) => ipKeyGenerator(clientIp(req)),
    }),
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/healthz', (_req, res) => {
    try {
      pingDb();
      res.json({ ok: true, uptime: Math.round(process.uptime()) });
    } catch {
      res.status(503).json({ ok: false });
    }
  });

  app.use('/v1/contact', contactRouter);

  app.use((_req, res) => res.status(404).json({ ok: false, error: 'Not found' }));

  // Express 5 forwards errors from async handlers here automatically.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ ok: false, error: 'Malformed JSON' });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ ok: false, error: 'Request too large' });
    }
    logger.error({ err, path: req.path }, 'unhandled error');
    return res.status(500).json({ ok: false, error: 'Internal server error' });
  });

  return app;
}
