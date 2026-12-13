import { z } from 'zod';

// Every setting comes from environment variables. If anything required is
// missing or malformed, the process exits at startup instead of failing later.
const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('production'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // Comma-separated list of sites allowed to call the API from a browser.
  ALLOWED_ORIGINS: z
    .string()
    .min(1)
    .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean)),

  DB_PATH: z.string().min(1).default('./data/messages.db'),

  SMTP_HOST: z.string().min(1).default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().default(465),
  SMTP_USER: z.email(),
  SMTP_PASS: z.string().min(1),
  MAIL_TO: z.email(),

  TURNSTILE_SECRET: z.string().min(1),

  CONTACT_LIMIT_PER_HOUR: z.coerce.number().int().min(1).default(5),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = Object.freeze(parsed.data);
