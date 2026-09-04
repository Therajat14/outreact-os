# Changelog

All notable changes to this project are documented here. Maintained by all AI agents and humans working on OutreachOS — see `AGENTS.md` (Documentation & Change-Log Policy).

Format: [Keep a Changelog](https://keepachangelog.com/) style. This project is pre-`1.0.0`; changes are added under `Unreleased` until a release is made.

## Unreleased

### Added

#### Backend platform
- `packages/contracts` — single source of truth for API types, Zod validation schemas (`loginSchema`, `registerSchema`, `profileUpdateSchema`, `campaignCreateSchema`, `aiProviderSchema`, `templateSchema`, `settingsSchema`), and queue payload types (`ResearchJobData`, `GenerateJobData`, `SendJobData`) shared across services and the worker.
- `packages/db` — Prisma schema with a Prisma client, 3 versioned migrations (`init`, `add_email_approved_by`, `add_csv_companies`) and an idempotent dataset seed (`demo@outreachos.dev`). Schema models `User`, `UserProfile`, `AIProvider`, `AIModel`, `EmailAccount`, `Campaign`, `Company`, `ResearchResult`, `GeneratedEmail`, `EmailTimelineEvent`, `EmailTemplate`, `QueueJob`, `Notification`, `AiUsageRecord` per `docs/DOMAIN-MODEL.md`.
- `packages/backend` — shared service helpers: pino structured logging with request tracing, `{ data, error }` JSON envelope + `ok()`/`fail()` wrappers, pagination, JWT auth middleware (jose HS256, jti revocation via Redis), AES-256-GCM key encryption for BYOK provider keys, OAuth placeholder + dry-run email sending (`sendEmail`), BullMQ producer helpers (`researchQueue`, `generateQueue`, `sendQueue`, `enqueue*`), event/activity tracing, and notification helpers.
- `services/auth` (port 3101) — `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` (JWT revoked via Redis), `GET /auth/me`; `GET /profile/settings`, `PUT /profile/settings` (profile + skills). bcryptjs password hashing, AES-256-GCM encrypted AI keys at rest (never returned to clients).
- `services/campaigns` (port 3102) — `GET/POST /campaigns`, `GET/PUT/DELETE /campaigns/:id`, `POST /campaigns/:id/pause|resume|duplicate`; `GET /campaigns/:id/companies` + `GET /companies` + `GET /companies/:id`; `GET/POST /templates`, `PUT/DELETE /templates/:id`; `POST /csv/upload` (multipart CSV parse, column detection, preview + `columnMapping`). Creating a campaign auto-enqueues research jobs.
- `services/email` (port 3103) — `GET /emails` (+`?campaignId=`), `GET /emails/:id` (with send `timeline`), `POST /emails/:id/approve` (enqueues send job), `POST /emails/:id/reject`, `POST /emails/:id/regenerate`; `GET /email-accounts`, `POST /email-accounts/connect`, `DELETE /email-accounts/:id`; open-tracking pixel `GET /track/open/:emailId` and reply webhook `POST /track/reply`.
- `services/ai` (port 3104) — `GET /ai-providers`, `POST /ai-providers/connect` (stores encrypted key), `POST /ai-providers/:id/test`, `DELETE /ai-providers/:id`; `GET /ai-usage/records`, `GET /ai-usage/summary`.
- `services/analytics` (port 3105) — `GET /dashboard/stats`, `GET /dashboard/recent-campaigns`, `GET /dashboard/recent-emails`, `GET /dashboard/queue`, `GET /dashboard/ai-activity`; `GET /analytics/summary`; `GET /queue/jobs`, `GET /queue/summary` (BullMQ counts + worker health), `GET /queue/activity`; `GET /notifications` (+ mark read/delete).
- `workers/pipeline` — BullMQ consumer with three workers (research concurrency 2, generate 2, send 1). Research stage gathers company context + creates `ResearchResult`; generate stage produces personalized subject/body per company (prompt template `{{company}}` + profile context) tracking tokens/cost; send stage respects `emailDelay`, daily limit, working hours, sends via connected account or dry-run, and marks campaigns complete when no emails remain pending.
- `apps/api` — refactored from a lone health endpoint into the **API gateway** (Express 5 reverse proxy, port 3000): streams `Authorization` through untouched (no body parsing — that broke proxying), route prefixes from `service_x_SERVICE_URL` env, CORS for `http://localhost:5173`, `GET /health` reporting all upstream services, and a central 404/error handler. Express 5 path-to-regexp v8 requires `app.use('/api/v1', ...)` (a bare `*` throws `PathError`).
- `turbo.json` — declared `globalEnv`/`globalPassThroughEnv` (service URLs, ports, secrets) so env vars no longer warn under Turborepo.

#### Frontend
- `apps/web` routing & auth — added `react-router-dom`; `src/api/client.ts` (typed fetch client, base URL `VITE_API_URL ?? http://localhost:3000/api/v1`, bearer token in localStorage, `{ data, error }` unwrap, FormData-aware for CSV upload); `src/auth-context.ts` + `src/auth.tsx` + `src/useAuth.ts` (AuthProvider: session restore via `GET /auth/me`, login/register/logout); routes `/`, `/login`, `/register`, and a protected `/dashboard` tree.
- `apps/web/src/pages/LoginPage.tsx` / `RegisterPage.tsx` — working forms against the real auth API (client-side validation, error surfacing, redirect to dashboard).
- `apps/web/src/pages/dashboard/` — `DashboardLayout.tsx` (sidebar + topbar, mobile menu, profile/logout footer), `DashboardHomePage.tsx` (8 stat cards, queue summary, recent campaigns table, recent emails table, notifications feed, refresh + "New campaign" flow), `CampaignsPage.tsx` (campaign table with per-campaign company drill-in and create dialog), `EmailsPage.tsx` (email history with approve/reject actions), shared `components.tsx` (StatCard, StatusBadge/EmailBadge, CreateCampaignDialog with CSV upload, error/empty rows).
- UI wiring uses the shared `@repo/ui` primitives (`button`, `card`, `badge`, `cn`) and the existing dark-first Tailwind design tokens; no new component libraries added.

### Fixed
- `services/email` `POST /emails/:id/approve` — previously skipped enqueueing the send job when no email account was connected, leaving emails stuck at `queued`; now always enqueues the send job (the worker handles the dry-run path).
- `workers/pipeline` research/generate handlers — BullMQ stall-retries re-run handlers, so conditional `prisma.campaign.update` calls threw `Invalid `prisma.campaign.update()` ... No record was found for an update` when the campaign had already advanced; switched to idempotent `updateMany`, `researchResult` upsert by `companyId`, and a failure path that marks the company `failed`, captures `lastError` on the queue job, and re-evaluates campaign status.
- `apps/api` gateway — removed the `next()` call after proxying (it hit the 404 handler after a response was sent); removed `express.json()` (body parsing consumed the stream and hung upstream proxied requests); query strings are stripped before prefix matching so routes like `/emails?campaignId=...` route correctly.
- `apps/web` lint — restructured effect data-loading to set state only in `.then()` callbacks (react-hooks `set-state-in-effect`), split the auth context/provider/hook across files, and fixed fast-refresh `only-export-components` violations.

### Changed
- `README.md` — rewrote to document the running microservices platform: prerequisites (Docker Postgres, Redis), per-service start/dev commands, gateway routing table, and the wired web SPA.
- `docs/ARCHITECTURE.md` — updated from a roadmap to the implemented architecture (services, ports, gateway, worker pipeline, data flow, security model).
- `docs/API-SCHEMA.md` — now documents the implemented live endpoints (auth, profile, campaigns, companies, templates, csv, emails, tracking, email-accounts, ai-providers, ai-usage, dashboard, analytics, queue, notifications).
- `docs/UI-PAGES.md` — marked the SPA pages that are implemented (login, register, dashboard home, campaigns, email history) vs prototype-only.
- `apps/web/src/index.html` title remains "OutreachOS — AI-Powered Outreach Automation"; the SPA is now an authenticated app, not just the landing page.

### Removed
- `apps/web` — removed the redundant direct `@radix-ui/react-slot` dependency (deduplicated via `@repo/ui`) and legacy starter files (`App.css`, `index.css`, demo assets, `public/icons.svg`).

## Baseline

### Added
- `opencode.json` — added a project-level opencode config with an `instructions` array so `AGENTS.md` and the `docs/` files are always loaded as context at the start of every opencode session in this project.
- `docs/assets/prototype/` — moved the UI prototype into `docs/assets/` as a clean reference asset for AI agents.
- `AGENTS.md` — added a Documentation & Change-Log Policy (agents must always update `docs/` and log changes in `CHANGELOG.md`) and a Production Best Practices section.
- `CHANGELOG.md` — started a running log of all project changes.
- `apps/api/` — reset to a minimal Express 5 + TypeScript app with a single `GET /health` endpoint; removed all prior Prisma/generated/agent scaffolding.
- `docs/` — created `DOMAIN-MODEL.md`, `API-SCHEMA.md`, `UI-PAGES.md`, `ARCHITECTURE.md`, and `PROTOTYPE.md` documenting the domain, API contracts, every UI page, architecture, and the reference prototype.
- `packages/ui` — added shadcn-style primitives and a `cn()` helper: `button.tsx` (with variants + `asChild`), `card.tsx` (Card/CardHeader/CardTitle/CardDescription/CardContent/CardFooter), `badge.tsx`, and `cn.ts`. Switched the package to bundler module resolution since it is consumed via source by Vite/Next bundlers. Added deps: `class-variance-authority`, `clsx`, `tailwind-merge`, `@radix-ui/react-slot`.
- `apps/web` — ported the prototype landing page into the Vite SPA as `src/pages/LandingPage.tsx`, wired into `App.tsx`, set up the design system baseline (Tailwind 3, dark-first HSL tokens in `globals.css`, Inter font), and added BYOK provider metadata port (`src/config/ai-providers.ts`).

### Changed
- `apps/docs/app/page.tsx` — updated the starter page's `@repo/ui/button` usage to match the new shadcn-style Button API (removed the `appName` prop).
- `apps/web/index.html` — set title to "OutreachOS — AI-Powered Outreach Automation", added meta description and Inter font preload.
- `apps/web/src/pages/LandingPage.tsx` — UI polish pass to align with the reference prototype: animated underline nav hover, feature/provider/pricing card hover lift, CTA dots overlay, `MotionConfig reducedMotion="user"`.
- `apps/web/src/globals.css` — smooth scrolling, `scroll-margin-top` on section anchors, `prefers-reduced-motion` override.

### Fixed
- `apps/web` — fixed landing page black screen in Vite dev: `@radix-ui/react-slot` was prebundled against `react@19.2.0` while the app used `react@19.2.8`, so two React instances loaded and hooks crashed. Fixed by aligning `@repo/ui`'s react deps to `^19.2.8` and adding `resolve.dedupe: ['react', 'react-dom']` to `apps/web/vite.config.ts`.

### Removed
- Deleted the root-level `reference/prototype/` folder in favor of `docs/assets/prototype/`.
- Removed stale Prisma schema, migrations, generated client, and agent-specific config from `apps/api/`.
- Removed the unused `package-lock.json` from the reference prototype (`docs/assets/prototype/`), and added a `tsconfig.json` + lockfile for standalone running.
- Cleaned `apps/api/.gitignore` of the obsolete `/generated/prisma` entry; added `dist` build output.
- `apps/web` — removed default Vite starter files (`App.css`, `index.css`, demo assets, `public/icons.svg`).