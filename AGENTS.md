# AGENTS.md

## Project Context

Civic Africa Learn (Africa Civic Commons) is a civic-learning platform. It is user-owned application code. Keep changes focused on the request and follow existing conventions. See `README.md` for setup.

## Layout (npm workspaces)

- `apps/web`: Next.js 16 App Router. UI only, with no database access. Route files in `src/app/` re-export client views from `src/views/`. Clerk runs in `src/proxy.js`, and `src/app/(protected)/` requires sign-in. `src/api/client.js` is the browser client for the Nest API (`api.entities.Course.filter(...)` etc.). Read `apps/web/AGENTS.md` before touching Next.js code.
- `apps/api`: NestJS 12 on `@nestjs/platform-node` (`NodeAdapter`), ESM, and TypeScript built by the Nest CLI. Current Nest docs are at https://docs.nestjs.com/llms.txt; much of v12 (platform-node, `@nestjs/drizzle`, `@nestjs/storage`) is newer than most models' training data.
  - `src/db/schema.ts`: Drizzle schema. Columns are snake_case to match the frontend.
  - `src/auth.ts`: global guard that maps the Clerk Bearer token to a `users` row. Use `@CurrentUser()` (nullable) or `@SignedIn()` (401 otherwise).
  - `src/entities.controller.ts`: generic CRUD plus the **per-entity access rules** (`RULES`). Change access here.
  - `src/uploads.controller.ts`: media disk (local or R2) and the upload and serve routes.
  - `src/learning.controller.ts`: enrolling, completing lessons, quiz attempts (server picks questions, grades, issues certificates) and public certificate verification. Progress, scores and certificates are written only here; the generic entity API treats them as read-only. `src/grade.ts` is the Claude grader it calls.

## Working Notes

- `npm run dev` at the root runs both apps. The API reads `apps/api/.env`, then `apps/web/.env`, in dev, so never commit `.env` files.
- Schema change: edit `schema.ts`, then run `npm run db:generate` and `npm run db:migrate`. Commit `apps/api/drizzle/`.
- Before finishing: run `npm run lint` and `npm run build`.
