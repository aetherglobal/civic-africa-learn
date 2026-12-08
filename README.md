# Civic Africa Learn

Africa Civic Commons: free civic learning on mineral governance, public finance, and accountability.

A pnpm + Turborepo monorepo (`pnpm-workspace.yaml` holds the shared version catalog, the 7-day release cooldown and the allowed install scripts):

| App        | Stack                                                                                                                                           | Port |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `apps/web` | Next.js 16 (App Router), Clerk, TanStack Query, Tailwind/shadcn                                                                                 | 3000 |
| `apps/api` | NestJS 12 on `@nestjs/platform-node`, Drizzle ORM + Postgres, Clerk token check, Claude grading, `@nestjs/storage` (local disk / Cloudflare R2) | 8000 |

The browser only talks to the web origin: Next rewrites `/api/*` to the Nest API (`apps/web/next.config.mjs`), so there's no CORS. The browser client sends the Clerk session token as `Authorization: Bearer`, and Nest verifies it. A future mobile app calls the API directly the same way.

## Run locally

Prerequisites: Node 24+, and Postgres. Docker works:

```bash
docker run -d --name civic-africa-learn-db --restart unless-stopped \
  -e POSTGRES_USER=civic -e POSTGRES_PASSWORD=civic -e POSTGRES_DB=civic_africa_learn \
  -p 127.0.0.1:5434:5432 -v civic-africa-learn-pg:/var/lib/postgresql postgres:18
```

Then:

```bash
pnpm install
cp apps/web/.env.example apps/web/.env   # Clerk keys, API_URL
cp apps/api/.env.example apps/api/.env   # database, Clerk secret, ADMIN_EMAILS, Claude, R2
pnpm db:migrate                       # apply Drizzle migrations
pnpm dev                              # api + web; open http://localhost:3000
```

After changing `apps/api/src/db/schema.ts`: `pnpm db:generate`, then `pnpm db:migrate`.

## Environment

| Variable                            | Used by  | Purpose                                                                                |
| ----------------------------------- | -------- | -------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | web      | Clerk, from dashboard.clerk.com → API keys                                             |
| `CLERK_SECRET_KEY`                  | web, api | Clerk server key; the API verifies session tokens with it                              |
| `DATABASE_URL`                      | api      | Postgres connection string                                                             |
| `ADMIN_EMAILS`                      | api      | Comma-separated emails that become admins (stewards) on first sign-in                  |
| `ANTHROPIC_API_KEY`                 | api      | AI grading of open-ended quiz answers                                                  |
| `RESEND_API_KEY`                    | api      | Sends contact form messages by email (resend.com)                                      |
| `CONTACT_EMAIL`, `CONTACT_FROM`     | api      | Who receives contact emails (defaults to `ADMIN_EMAILS`) and the verified sender       |
| `API_URL`                           | web      | Where `/api` is proxied (default `http://localhost:8000`). Must be set at `next build` |
| `WEB_ORIGIN`                        | api      | Allowed origins for Clerk tokens in production                                         |
| `R2_*`                              | api      | Media storage; see `apps/api/.env.example`                                             |

In production, set these as platform secrets (Vercel for web, Fly.io for api). The API's `.env` loading is for local dev only, and real environment variables always win.

## Roles

- **Learner** (default): basic access means reading lessons. An admin can upgrade a learner to full access, which unlocks quizzes, certificates, and country-specific courses.
- **Admin**: reviews and publishes submitted courses (`/steward`) and manages access (`/admin/access`).

To make an existing user an admin: `UPDATE users SET role = 'admin' WHERE email = '…';`

## Uploads

Lesson videos go through `POST /api/uploads`. The file type is checked from the file bytes, and files are stored in Cloudflare R2 (`R2_BUCKET`) and served through `/api/uploads/:key` with Range support.
