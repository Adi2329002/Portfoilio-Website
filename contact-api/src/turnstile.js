import { config } from './config.js';
import { logger } from './logger.js';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Asks Cloudflare whether the Turnstile token from the browser is genuine.
// Any failure (bad token, timeout, Cloudflare unreachable) counts as "not human".
export async function verifyTurnstile(token, ip) {
  const body = new URLSearchParams({ secret: config.TURNSTILE_SECRET, response: token });
  if (ip) body.set('remoteip', ip);

  try {
    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(5_000),
    });
    const result = await res.json();
    if (!result.success) {
      logger.info({ codes: result['error-codes'] }, 'turnstile rejected');
    }
    return result.success === true;
  } catch (err) {
    logger.warn({ err }, 'turnstile verification unavailable');
    return false;
  }
}
