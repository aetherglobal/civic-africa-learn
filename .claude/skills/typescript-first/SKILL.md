---
name: typescript-first
description: Write strict, readable TypeScript for Next.js App Router projects—Server and Client Components, routes, and server code—aligned with npm workspaces tooling.
---

# TypeScript-First (Next.js)

We use **TypeScript for correctness and clarity**, not ceremony. Types should reduce bugs and review friction. This stack assumes **strict** `tsconfig`, the **`@/*` path alias**, the **Next.js plugin** in `tsconfig`, and **npm** workspaces for installs and scripts.

## Type Philosophy

- **PREFER** explicit, readable types over clever generics
- **AVOID** `any`; use `unknown` when the shape is not known at the boundary
- **AVOID** unsafe assertions (`as`); use narrowing, guards, or validated parsing (e.g. Zod)
- Let inference win when it stays obvious (simple callbacks, local variables)

## Types & Interfaces

- **PREFER** `type` for unions, discriminated unions, and utility compositions
- **PREFER** `interface` for object shapes you expect to extend or merge (e.g. component props)
- Keep exported types named and small; compose instead of mega-objects

## App Router & React Server Components

- **Default** exports in `app/` are Server Components unless the file (or a parent boundary) uses `"use client"`
- **Async server pages/layouts** are allowed; `await` data in the component body instead of fetching in client effects when the data is for first paint
- **Props typing**: Use `Readonly<{ ... }>` for `children`, `params`, and `searchParams` on layouts and pages
- **Dynamic routes**: Type `params` (and `searchParams` when used) to match folder segments and your installed `next` types. In current App Router versions they are often **async** (`Promise<{ id: string }>` etc.); `await` them in async server components and align with `.next/types` after `next dev` or `next build`
- **searchParams**: Treat values as possibly missing; narrow strings vs string arrays before use

## Client Components

- Add **`"use client"`** at the top when using hooks, browser APIs, or event handlers that require the client bundle
- **Events**: Use DOM types (`React.MouseEvent<HTMLButtonElement>`, etc.) from `react`
- **Children**: `import type { ReactNode } from "react"` for arbitrary children
- **Refs**: `RefObject`, `ComponentRef`, or `forwardRef` patterns with explicit element types

## Data Fetching & Caching

- Type **fetch** results and **cached** helpers explicitly at the boundary (e.g. `Promise<Article[]>`)
- For **Server Actions**, type the function signature and prefer **structured input** (FormData or typed fields) plus validation (Zod) instead of loose `any`

## Forms & Validation

- **PREFER** Zod (or similar) at boundaries: `z.infer<typeof schema>` as the single source of truth
- For client forms with a resolver, keep schema and inferred types in sync with `@hookform/resolvers/zod` when the project uses RHF

## Nullability & Safety

- Model **optional** and **nullable** fields explicitly; use `?.` and `??` instead of vague defaults
- Avoid non-null assertions (`!`) unless the compiler cannot see a guard you have already enforced

## Enums & Constants

- **AVOID** TypeScript `enum`; use string unions or `as const` objects
- Export literal maps with `as const` and `typeof X[keyof typeof X]` when you need union types

## Error Handling

- Type **catch** boundaries: `unknown` + narrowing, or typed error classes
- Do not widen failures to `any` when propagating from server actions or route handlers

## Imports & Modules

- **USE** the `@/` alias for app and shared code (`@/components/...`, `@/lib/...`)
- **USE** `import type` for type-only imports to avoid unnecessary runtime imports
- **AVOID** huge barrel files that re-export entire trees; prefer direct imports for clearer graphs and smaller bundles

## Environment Variables

- **Client-exposed** names must be prefixed with **`NEXT_PUBLIC_`**; never put secrets in those
- **Server-only** secrets: no `NEXT_PUBLIC_` prefix; only read in Server Components, Route Handlers, or server-only modules
- Declare env in a dedicated `.d.ts` or validated module so call sites stay typed

## Tooling (npm)

- **USE** `npx tsc --noEmit` (or the workspace's typecheck script) before claiming types are clean
- **USE** `pnpm add` / `pnpm --filter <app> <script>`; `pnpm-workspace.yaml` enforces a 7-day `minimumReleaseAge`, and shared versions live in its `catalog`

## Consistency

- Match existing project patterns for props (`interface` vs `type`), file layout, and validation libraries
- Prefer simple types that new contributors can read over exhaustive abstraction
