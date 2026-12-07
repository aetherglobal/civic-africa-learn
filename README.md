# Civic Ghana

Africa Civic Commons: free civic learning on mineral governance, public finance, and accountability.

An npm workspaces monorepo:

| App        | Stack                                                                                                                                           | Port |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `apps/web` | Next.js 16 (App Router), Clerk, TanStack Query, Tailwind/shadcn                                                                                 | 3000 |
| `apps/api` | NestJS 12 on `@nestjs/platform-node`, Drizzle ORM + Postgres, Clerk token check, Claude grading, `@nestjs/storage` (local disk / Cloudflare R2) | 3001 |

The browser only talks to the web origin: Next rewrites `/api/*` to the Nest API (`apps/web/next.config.mjs`), so there's no CORS. The browser client sends the Clerk session token as `Authorization: Bearer`, and Nest verifies it. A future mobile app calls the API directly the same way.

## Run locally

Prerequisites: Node 24+, and Postgres. Docker works:

```bash
docker run -d --name civic-ghana-db --restart unless-stopped \
  -e POSTGRES_USER=civic -e POSTGRES_PASSWORD=civic -e POSTGRES_DB=civic_ghana \
  -p 127.0.0.1:5434:5432 -v civic-ghana-pg:/var/lib/postgresql postgres:18
```

Then:

```bash
npm install
cp apps/web/.env.example apps/web/.env   # Clerk keys, ADMIN_EMAILS; the API reads this file too
npm run db:migrate                       # apply Drizzle migrations
npm run dev                              # api + web; open http://localhost:3000
```

After changing `apps/api/src/db/schema.ts`: `npm run db:generate`, then `npm run db:migrate`.

## Environment

| Variable                                              | Used by  | Purpose                                                                                |
| ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`                   | web      | Clerk, from dashboard.clerk.com → API keys                                             |
| `CLERK_SECRET_KEY`                                    | web, api | Clerk server key; the API verifies session tokens with it                              |
| `DATABASE_URL`                                        | api      | Postgres connection string                                                             |
| `ADMIN_EMAILS`                                        | api      | Comma-separated emails that become admins (stewards) on first sign-in                  |
| `ANTHROPIC_API_KEY`                                   | api      | AI grading of open-ended quiz answers                                                  |
| `API_URL`                                             | web      | Where `/api` is proxied (default `http://localhost:3001`). Must be set at `next build` |
| `WEB_ORIGIN`                                          | api      | Allowed origins for Clerk tokens in production                                         |
| `STORAGE_DRIVER`, `S3_*`, `AWS_*`, `MEDIA_PUBLIC_URL` | api      | Media storage; see `apps/web/.env.example`                                             |

In production, set these as platform secrets (Vercel for web, Fly.io for api). The API's `.env` loading is for local dev only, and real environment variables always win.

## Roles

- **Learner** (default): basic access means reading lessons. An admin can upgrade a learner to full access, which unlocks quizzes, certificates, and country-specific courses.
- **Admin**: reviews and publishes submitted courses (`/steward`) and manages access (`/admin/access`).

To make an existing user an admin: `UPDATE users SET role = 'admin' WHERE email = '…';`

## Uploads

Lesson videos go through `POST /api/uploads`. The file type is checked from the file bytes, and files are stored in `apps/api/storage/media` and served with Range support. Set `STORAGE_DRIVER=s3` and the R2 variables to store them in Cloudflare R2 instead; no code changes are needed.
