import { Router } from 'express';
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { z } from 'zod';
import { config } from '../config.js';
import { logger } from '../logger.js';
import { saveMessage, setEmailStatus } from '../db.js';
import { sendNotification } from '../mailer.js';
import { verifyTurnstile } from '../turnstile.js';
import { clientIp } from '../util/client-ip.js';

const name = z
  .string()
  .trim()
  .max(50, 'Must be 50 characters or fewer')
  .regex(/^[\p{L}\p{M}' .-]*$/u, 'Only letters, spaces, apostrophes, dots and hyphens')
  .optional()
  .transform((value) => value || null);

const ContactSchema = z.object({
  firstName: name,
  lastName: name,
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address').max(254)),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(5000, 'Message must be 5000 characters or fewer'),
  turnstileToken: z.string().min(1, 'Verification token missing').max(2048),
  website: z.string().max(500).optional(), // honeypot: real visitors never see or fill this
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: config.CONTACT_LIMIT_PER_HOUR,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(clientIp(req)),
  handler: (_req, res) =>
    res.status(429).json({ ok: false, error: 'Too many messages. Please try again later.' }),
});

export const contactRouter = Router();

contactRouter.post('/', contactLimiter, async (req, res) => {
  const parsed = ContactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: 'Validation failed',
      fields: z.flattenError(parsed.error).fieldErrors,
    });
  }

  const { website, turnstileToken, ...data } = parsed.data;
  const ip = clientIp(req);

  // Bot filled the hidden field: pretend success so it learns nothing.
  if (website) {
    logger.info({ ip }, 'honeypot triggered');
    return res.status(202).json({ ok: true });
  }

  if (!(await verifyTurnstile(turnstileToken, ip))) {
    return res.status(403).json({ ok: false, error: 'Human verification failed. Please retry.' });
  }

  // Store first so the message survives even if email delivery fails.
  const id = saveMessage({ ...data, ip, userAgent: req.get('user-agent')?.slice(0, 300) ?? null });

  try {
    await sendNotification({ id, ...data, ip });
    setEmailStatus(id, 'sent');
    logger.info({ id }, 'message stored and emailed');
  } catch (err) {
    setEmailStatus(id, 'failed', String(err?.message ?? err).slice(0, 500));
    logger.error({ id, err }, 'message stored but email failed');
  }

  return res.status(202).json({ ok: true });
});
