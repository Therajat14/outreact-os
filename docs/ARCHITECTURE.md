# Architecture

## Monorepo Layout

```
outreachOS/
├── apps/
│   ├── api/              # API gateway — reverse proxy (port 3000)
│   ├── docs/             # Next.js 16 docs site (port 3001)
│   ├── web/              # Vite 8 + React 19 SPA (port 5173)
├── services/
│   ├── auth/             # Auth + profile (port 3101)
│   ├── campaigns/        # Campaigns/companies/templates/CSV (port 3102)
│   ├── email/            # Emails, accounts, tracking (port 3103)
│   ├── ai/               # AI providers + usage (port 3104)
│   └── analytics/        # Dashboard/analytics/queue/notifications (port 3105)
├── workers/
│   └── pipeline/         # BullMQ research → generate → send worker
├── packages/
│   ├── ui/               # Shared React components
│   ├── backend/          # Shared service helpers (logging, auth, queue, encryption, email)
│   ├── contracts/        # Shared API types + Zod validation + queue payloads
│   ├── db/               # Prisma schema, migrations, seed
│   ├── eslint-config/    # Shared ESLint configs
│   └── typescript-config/# Shared TS configs
├── docs/
│   ├── assets/prototype/ # UI reference prototype (AI spec, not maintained)
│   │   └── ...           # Project documentation (see README)
├── docker/               # Dockerfiles and compose (future)
├── AGENTS.md             # Shared context for AI agents
├── CHANGELOG.md          # Running log of all changes
└── turbo.json            # Turborepo config
```

**Package manager:** pnpm 9.x with workspaces
**Monorepo tool:** Turborepo

## Runtime Topology

```
                        ┌──────────────────────────────────────────────┐
   Browser (Vite:5173)  │   Gateway (Express 5 :3000, apps/api)        │
        │               │   app.use('/api/v1', …) prefix→service proxy │
        │  /api/v1/*    └───────┬────────┬────────┬────────┬───────────┘
        ▼                       │        │        │        │
                        ┌───────▼──┐ ┌───▼────┐ ┌─▼─────┐ ┌▼─────────┐
   Redis (BullMQ)  ◄─── │ campaigns │ │ email  │ │  ai   │ │analytics │
   │                   │          │ │        │ │       │ │          │
   ▼                   └────────┬──┘ └───┬────┘ └─┬─────┘ └┬─────────┘
 workers/pipeline               └────────┴───┬────┴─────────┘
   (research→generate→send)                  │ all services share
                        PostgreSQL (Prisma,  │ packages/db schema)
   Redis (JWT jti        packages/db:5433)   ▼
   revocation)        ┌─────────────────────────────┐
                      │  User / Profile / Company /  │
                      │  ResearchResult / GeneratedEmail │
                      │  Campaign / QueueJob / ...  │
                      └─────────────────────────────┘
```

**Ports:** gateway 3000 · auth 3101 · campaigns 3102 · email 3103 · ai 3104 · analytics 3105 · web 5173 · docs 3001 · Postgres 5433 · Redis 6379.

## Gateway

`apps/api` is a thin reverse proxy (Express 5). Key behaviors:

- All `/api/v1/*` traffic is routed by first-path-prefix to a service (`*_SERVICE_URL` env vars).
- The request body is streamed untouched — **no `express.json()` on the gateway** (parsing consumed the body and hung upstream requests).
- `Authorization` headers pass through so each service authenticates requests itself.
- CORS allows the web origin (`http://localhost:5173`).
- `GET /health` reports upstream service availability.
- Express 5 uses path-to-regexp v8 which **rejects bare `*` patterns** (`app.all('/api/v1/*')` throws `PathError`); prefix proxy uses `app.use('/api/v1', ...)` and strips query strings before matching.

## Service Org (single responsibility per service)

| Service | Scope | Key routes |
|---------|-------|-----------|
| `auth` (3101) | Identity + profile | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`; `GET/PUT /profile/settings` |
| `campaigns` (3102) | Outreach data | `GET/POST /campaigns`, `GET/PUT/DELETE /campaigns/:id`, `pause/resume/duplicate`; `GET /companies`; `GET/POST /templates`; `POST /csv/upload` |
| `email` (3103) | Correspondence | `GET /emails`(+campaignId), `GET /emails/:id`, `approve/reject/regenerate`; `GET /email-accounts`, `connect/disconnect`; `GET /track/open/:emailId`, `POST /track/reply` |
| `ai` (3104) | BYOK + usage | `GET/POST /ai-providers`, `POST /ai-providers/:id/test`, `DELETE /ai-providers/:id`; `GET /ai-usage/records`, `GET /ai-usage/summary` |
| `analytics` (3105) | Observability | `GET /dashboard/*`, `GET /analytics/summary`, `GET /queue/*`, `GET /notifications` |

## Worker Pipeline (`workers/pipeline`)

BullMQ consumers reading from Redis queues enqueued by the services.

| Worker | Queue | Concurrency | Work |
|--------|-------|-------------|------|
| research | `bull:research` | 2 | Company context → `ResearchResult`; marks company `researching/…/completed` |
| generate | `bull:generate` | 2 | `ResearchResult` + profile + template → personalized subject/body `GeneratedEmail` (tokens/cost tracked) |
| send | `bull:send` | 1 | Pacing (`emailDelay`), daily limit, working hours → send via account or dry-run → increments `emailsSent`, timeline event, campaign `completed` check |

Handlers are **idempotent** (BullMQ stall-retries re-run them): status transitions use `updateMany` (non-throwing), `researchResult` is upserted, and failures mark the company/queue-job `failed` with `lastError` while still re-evaluating campaign state.

## Shared Packages

| Package | Purpose |
|---------|---------|
| `@repo/contracts` | Domain/API types, Zod schemas, queue payload types — single source of truth |
| `@repo/db` | Prisma client + schema + migrations + seed |
| `@repo/backend` | pino logging + request tracing, `{data,error}` envelope, JWT middleware (jose + Redis revocation), AES-256-GCM encryption, BullMQ producers, dry-run email sender, notifications, activity tracing |
| `@repo/ui` | React primitives (button, card, badge, cn) |
| `@repo/eslint-config` / `@repo/typescript-config` | Shared lint + TS strict configs |

## Prototype → Production Mapping

The prototype (`docs/assets/prototype/`) is the **source of truth** for domain model, API contract, validation rules, UI behavior, and navigation.

| Prototype Layer | Production Replacement |
|----------------|----------------------|
| `lib/api/*.ts` (mock) | Real Express routes in `services/*`, proxied by `apps/api` gateway |
| `lib/mock-data.ts` | Prisma queries (`packages/db`) |
| `types/index.ts` | `packages/contracts` (shared types) |
| `lib/validation/index.ts` | `packages/contracts` Zod schemas, enforced in each service |
| `components/ui/*` (47 shadcn/ui) | `packages/ui` (ported subset; expand as pages are built) |
| `components/shared/*` | `packages/ui` for shared components |
| `components/layout/*` | `apps/web` (app-specific layout) |
| `providers/*` | `apps/web` |
| `config/*` | Split: shared → `packages/`, app-specific → `apps/web/` |

## Tech Stack

### Frontend (Production)

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | React 19 + Vite 8 | SPA in `apps/web/` |
| Routing | react-router-dom 7 | Declarative routes, protected `/dashboard` tree |
| UI | Tailwind CSS + `@repo/ui` primitives | Dark-first HSL design tokens |
| Server State | Browser fetch via `src/api/client.ts` | Typed client; React Query planned |
| Forms | Native forms + client validation | Zod/react-hook-form planned |
| Animations | Framer Motion | Landing page |

### Backend (Production)

| Layer | Technology | Notes |
|-------|-----------|-------|
| Runtime | Node.js >= 18 | |
| Framework | Express 5 + TypeScript | Gateway + five microservices, all ESM |
| ORM | Prisma | Schema in `packages/db`, migrations versioned |
| Database | PostgreSQL | Primary data store |
| Cache/Queue | Redis + BullMQ | Queues, JWT revocation, queue status |
| Auth | JWT + OAuth 2.0 | OAuth flows for email provider integration |
| AI | Provider SDKs | Research + generation (dry-run until BYOK configured) |

## Data Flow

```
CSV Upload → Parse & Validate → Create Companies (campaigns svc)
                                        ↓  enqueue research jobs
                          Research (pipeline worker) → ResearchResult
                                        ↓  enqueue generate jobs
                          Email Generation (pipeline worker) → GeneratedEmail
                                        ↓
                          GeneratedEmail → Pending Review (web UI approve/reject)
                                        ↓  approve → enqueue send job
                          Send (pipeline worker) via Gmail/Outlook OAuth (or dry-run)
                                        ↓
                          Track: open pixel, reply webhook → timeline + analytics
```

## AI Pipeline

1. **Research Phase**: For each company, gather overview, mission, products, industry, technologies, hiring info, recent news, sources → structured `ResearchResult`.
2. **Generation Phase**: Using research context + user profile + prompt template (`{{company}}`), produce a personalized subject line and body; tokens/cost tracked per email.
3. **Sending Phase**: Respects `emailDelay`, daily limits, and working hours; sends via connected account (OAuth) or falls back to dry-run so the full flow is demonstrable without credentials.

## Security Model

- **API Keys**: AES-256-GCM encrypted at rest via `ENCRYPTION_KEY`; masked in API responses; never returned to the browser.
- **Email Auth**: OAuth 2.0 only (no passwords stored).
- **Sessions**: JWT (jose, HS256) with a `jti` that is revoked on logout via Redis, so tokens die server-side.
- **User Data**: Isolated per account (`userId` scoping enforced by each service).
- **Validation**: Zod schemas on both client and server; `{ data, error }` envelopes; central error handling — no stack traces leak.

## Design System

- **Theme**: Dark-first with full light mode support
- **Colors**: HSL CSS variables with semantic tokens (primary, success, warning, destructive)
- **Components**: shadcn/ui default style, 12px border radius
- **Typography**: Inter font family
- **Animations**: Framer Motion for page transitions and micro-interactions