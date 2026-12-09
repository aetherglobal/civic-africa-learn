import { z } from 'zod/v4';

for (const file of ['.env', '../web/.env']) {
  try {
    process.loadEnvFile(file);
  } catch {}
}

// Fail at startup, not on the first request, when production is missing configuration.
const required = z.string().trim().min(1);
const Env = z.object({
  DATABASE_URL: required,
  CLERK_SECRET_KEY: required,
  ...(process.env.NODE_ENV === 'production' && {
    WEB_ORIGIN: required,
    ADMIN_EMAILS: required,
    CLERK_WEBHOOK_SIGNING_SECRET: required,
    R2_ACCOUNT_ID: required,
    R2_BUCKET: required,
    R2_ACCESS_KEY_ID: required,
    R2_SECRET_ACCESS_KEY: required,
  }),
});

export function assertEnv() {
  const parsed = Env.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
    throw new Error(`Missing or empty environment variables: ${missing}`);
  }
}
