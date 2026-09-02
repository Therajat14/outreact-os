# AGENTS.md — Shared Project Context

This file is the **single source of truth** for any AI agent or model working on the OutreachOS codebase. Read this first before making changes. It answers: what is this project, how is it structured, where is the reference prototype, what are the conventions, and what is expected of every agent (docs + change-log discipline).

## Project Overview

**OutreachOS** is an AI-powered cold outreach automation platform. Users upload a CSV of target companies; the platform researches each company, generates personalized cold emails using the user's own LLM API keys (BYOK), and sends them through connected Gmail/Outlook accounts.

Workflow:

```
CSV upload → AI research (web + LLM) → email generation (LLM)
          → manual approve/reject → queue → send via Gmail/Outlook → track opens/replies/bounces
```

## Current State

- **`docs/assets/prototype/`** — A complete, functional UI prototype (Next.js 13, mock data). This is the **reference spec** for the product. It is NOT part of the pnpm workspace and is NOT a maintained app. Consult it when building any page or feature.
- **`apps/api/`** — Cleaned and reset. Currently just a basic Express 5 + TypeScript health endpoint. Everything else is to be built from scratch.
- **`apps/web/`** — Vite 8 + React 19 SPA. Currently blank starter.
- **`apps/docs/`** — Next.js 16 docs site.
- **`docs/`** — Project documentation (domain model, API schema, UI pages, architecture, prototype) + `docs/assets/` (reference assets).
- **`services/`, `workers/`, `docker/`** — Empty placeholders for future microservices, background workers, and container configs.

## Where to Look

| If you need... | Go here |
|----------------|---------|
| UI layout / page design | `docs/assets/prototype/app/` |
| Reusable UI components | `docs/assets/prototype/components/` |
| Domain types & entities | `docs/DOMAIN-MODEL.md` + `docs/assets/prototype/types/index.ts` |
| API contracts (mock) | `docs/API-SCHEMA.md` + `docs/assets/prototype/lib/api/index.ts` |
| Validation rules | `docs/assets/prototype/lib/validation/index.ts` |
| Page-by-page spec | `docs/UI-PAGES.md` |
| Architecture & roadmap | `docs/ARCHITECTURE.md` |
| Prototype overview | `docs/PROTOTYPE.md` |
| Change log | `CHANGELOG.md` (root) |

## Monorepo Layout

```
outreachOS/
├── apps/
│   ├── api/               # Express 5 REST API (port 3000)
│   ├── docs/              # Next.js 16 docs site (port 3001)
│   ├── web/               # Vite 8 + React 19 SPA (port 5173)
├── packages/
│   ├── ui/                # Shared React components
│   ├── eslint-config/     # Shared ESLint configs
│   └── typescript-config/ # Shared TS configs
├── docs/
│   ├── assets/prototype/  # UI reference prototype (AI spec, not maintained)
│   ├── DOMAIN-MODEL.md
│   ├── API-SCHEMA.md
│   ├── UI-PAGES.md
│   ├── ARCHITECTURE.md
│   └── PROTOTYPE.md
├── services/              # Microservices (empty, future)
├── workers/               # Background workers (empty, future)
├── docker/                # Container configs (empty, future)
├── AGENTS.md              # Shared context for AI agents
├── CHANGELOG.md           # Running log of all changes
├── turbo.json             # Turborepo config
└── pnpm-workspace.yaml    # pnpm workspace config
```

## Commands

Package manager is **pnpm 9.x**. Use `pnpm dev --filter=<app>` to run a single app.

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Run all apps (Turborepo) |
| `pnpm dev --filter=api` | Run API only (port 3000) |
| `pnpm dev --filter=web` | Run web SPA only (port 5173) |
| `pnpm build` | Build all apps |
| `pnpm lint` | Lint all apps |
| `pnpm check-types` | Type-check all apps |

## Conventions

### General
- TypeScript everywhere, strict mode.
- Shared configs come from `@repo/typescript-config` and `@repo/eslint-config`.
- New API code should extend `@repo/typescript-config/base.json`.

### API (`apps/api`)
- Express 5, ESM (`"type": "module"`), Node.js >= 18.
- Entry point: `src/index.ts`.
- Base path for all future routes: `/api/v1/...`.
- Current endpoint: `GET /health` → `{ status: 'ok', timestamp }`.
- Route organization should follow `docs/API-SCHEMA.md`.
- Apply Zod validation (see `docs/assets/prototype/lib/validation/index.ts`) on all request bodies.

### Frontend (`apps/web`)
- Vite + React 19 SPA.
- Future UI should match the design system in the prototype: shadcn/ui components, Tailwind CSS, dark-first theme with HSL CSS variables.
- Domain types must match `docs/DOMAIN-MODEL.md`.

### Naming & Style
- Prefer PascalCase for components/types, camelCase for functions/variables/files.
- No comments unless they clarify non-obvious logic.
- Follow existing patterns in neighboring files rather than introducing new libraries.

## Documentation & Change-Log Policy (REQUIRED)

Every agent MUST keep the project's documentation accurate. Docs that go stale are worse than no docs.

1. **Keep `docs/` current.** Whenever you add, change, or remove a feature, endpoint, type, page, or convention, update the matching doc in `docs/` in the same change set. Do not leave documentation for a later task.
   - Code/API/validation changes → update `docs/API-SCHEMA.md`, `docs/DOMAIN-MODEL.md`, `docs/ARCHITECTURE.md`.
   - UI/page changes → update `docs/UI-PAGES.md`, `docs/PROTOTYPE.md`.
   - Process/convention changes → update this `AGENTS.md`.

2. **Log every change in `CHANGELOG.md`.** After finishing any task, add an entry under the current date describing what was changed, why, and where. Use this format:

   ```
   ## 2026-09-02

   ### Added
   - ...

   ### Changed
   - ...

   ### Fixed
   - ...

   ### Removed
   - ...
   ```

3. **Keep the README accurate.** Update `README.md` whenever the project structure, commands, or status change.

## Rules for AI Agents

1. **Always read AGENTS.md-referenced docs** relevant to the task before coding.
2. **Match the prototype** — when building a page, use `docs/assets/prototype/app/` as the visual/behavioral reference.
3. **Share types** — define domain types once (central location) and reuse; don't duplicate.
4. **Keep mock layer isolated** — the prototype's `lib/api/` defines the contract; the real API should implement that contract, not copy its mock data.
5. **Start from clean baseline** — don't reintroduce removed Prisma/generated code unless a task explicitly requires it.
6. **Document what you change** — update the relevant `docs/` files and add a `CHANGELOG.md` entry (see policy above).

## Production Best Practices

Follow these when building production code. Do not take shortcuts that create rework later.

### Security
- **Never commit secrets.** API keys, passwords, and tokens go in `.env` (git-ignored), never in source. Provide `.env.example` files with placeholder values.
- **BYOK model** — user AI keys are encrypted at rest, masked in the UI, and never returned to the browser.
- **Email auth** uses OAuth 2.0 only; never store user email passwords.
- Sanitize and validate all inputs (Zod on both client and server).
- Use parameterized queries / an ORM — never string-concatenate SQL.

### Backend
- Version the API (`/api/v1/...`).
- Return consistent JSON envelopes (`{ data, error }`), proper HTTP status codes, and paginated list responses.
- Centralize config via environment variables; fail fast on missing required vars.
- Add structured logging and request tracing from day one.
- Handle errors with a central error handler; never leak stack traces or internals to clients.

### Database
- Define the schema from `docs/DOMAIN-MODEL.md`.
- Use migrations (version-controlled) rather than manual schema edits.
- Add indexes for fields used in filters/sorting/joins.
- Never store derived/computed state that can be recomputed.

### Frontend
- Keep domain types in one shared location; import, don't duplicate.
- Componentize reusable UI — put shared components in `packages/ui/`.
- Handle loading, empty, and error states for every async view (see the prototype's `loading.tsx` / `empty-state.tsx`).
- Use React Query for server state; keep client state minimal.
- Respect accessibility and dark/light theming.

### Process
- Verify your work: run `pnpm lint` and `pnpm check-types` (and tests when they exist) before finishing.
- Make focused, reviewable changes; don't mix unrelated work.
- Follow the single-responsibility principle: one file, one clear job.
