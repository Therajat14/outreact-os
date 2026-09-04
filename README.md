# OutreachOS

AI-powered cold outreach automation platform. Upload a CSV of target companies, and OutreachOS researches each company, generates personalized cold emails using your own LLM API keys (BYOK), and sends them through your Gmail/Outlook accounts.

> **Current status:** The full stack runs together end-to-end. A gateway (`apps/api`) proxies five Express microservices (`services/*`) that share a Prisma/PostgreSQL schema and coordinate through Redis-backed BullMQ queues (research → generate → send). The web SPA (`apps/web`) is wired to the real API: register/login, a dashboard (stats, queue, recent campaigns/emails, notifications), a campaign list with per-campaign company drill-in, and an email-history page with approve/reject. When creating a campaign the UI uploads a CSV, the pipeline researches and generates personalized emails, and approvals are sent through the worker (dry-run until an email account is connected).

## What's Inside

### Apps

| App | Stack | Port | Description |
|-----|-------|------|-------------|
| `api` | Express 5 + TypeScript | 3000 | API gateway (reverse proxy to the five services) |
| `docs` | Next.js 16 + React 19 | 3001 | Documentation site |
| `web` | Vite 8 + React 19 | 5173 | Client-side SPA (landing, auth, dashboard) |

### Services

| Service | Port | Responsibilities |
|---------|------|------------------|
| `auth` | 3101 | Register/login/logout (JWT + Redis revocation), profile & settings |
| `campaigns` | 3102 | Campaigns, companies, templates, CSV upload/parse |
| `email` | 3103 | Generated emails, approval worklist, email accounts, open/reply tracking |
| `ai` | 3104 | BYOK AI providers (encrypted keys), AI usage records |
| `analytics` | 3105 | Dashboard stats, analytics, queue status, notifications |

### Worker

| Worker | Purpose |
|--------|---------|
| `pipeline` | BullMQ consumers: research → generate → send (pacing, daily limits, working hours) |

### Packages

| Package | Description |
|---------|-------------|
| `@repo/contracts` | Shared API types, Zod validation, queue payloads |
| `@repo/db` | Prisma schema, migrations, seed |
| `@repo/backend` | Shared service helpers (logging, auth, encryption, queue producers, email, notifications) |
| `@repo/ui` | Shared React component library (shadcn-style primitives) |
| `@repo/eslint-config` | Shared ESLint configurations |
| `@repo/typescript-config` | Shared TypeScript configurations |

### Reference

| Path | Description |
|------|-------------|
| `docs/assets/prototype/` | Full UI prototype (Next.js 13, mock data) — the product spec for AI agents. Not in the workspace. |

## Gateway Routing

`apps/api` proxies all `/api/v1/*` traffic to the services via `*_SERVICE_URL` env vars (defaults in `apps/api/.env.example`):

| Prefix | Target Service |
|--------|----------------|
| `/api/v1/auth`, `/profile` | auth (3101) |
| `/api/v1/campaigns`, `/companies`, `/templates`, `/csv` | campaigns (3102) |
| `/api/v1/emails`, `/email-accounts`, `/track` | email (3103) |
| `/api/v1/ai-providers`, `/ai-usage` | ai (3104) |
| `/api/v1/dashboard`, `/analytics`, `/queue`, `/notifications` | analytics (3105) |

## Documentation

| Doc | Contents |
|-----|----------|
| [docs/PROTOTYPE.md](docs/PROTOTYPE.md) | Overview of the UI prototype (`docs/assets/prototype/`) |
| [docs/DOMAIN-MODEL.md](docs/DOMAIN-MODEL.md) | Database/domain entities, types, and relations |
| [docs/API-SCHEMA.md](docs/API-SCHEMA.md) | API endpoints, contracts, and validation schemas |
| [docs/UI-PAGES.md](docs/UI-PAGES.md) | Every page in the app with features and interactions |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Monorepo structure, services, gateway, and data flow |
| [CHANGELOG.md](CHANGELOG.md) | Running log of all changes |

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm 9.x
- PostgreSQL (e.g. `docker run --name outreachos-postgres -p 5433:5432 -e POSTGRES_PASSWORD=outreachos -e POSTGRES_USER=outreachos -e POSTGRES_DB=outreachos -d postgres:16`)
- Redis 7.x (localhost:6379)

### Install

```sh
pnpm install
```

### Database

```sh
pnpm --filter db exec prisma migrate deploy
pnpm --filter db exec prisma db seed   # idempotent; creates demo@outreachos.dev / Password123!
```

### Run the backend

Each service/gateway reads `./.env` from its own directory. Copy the `.env.example` files first. Then, in separate terminals:

```sh
pnpm --filter auth dev      # or: node services/auth/dist/index.js
pnpm --filter campaigns dev
pnpm --filter email dev
pnpm --filter ai dev
pnpm --filter analytics dev
pnpm --filter pipeline dev  # worker (build first: pnpm --filter pipeline build)
pnpm --filter api dev       # gateway (port 3000)
```

### Run the web app

```sh
pnpm --filter web dev       # http://localhost:5173 (talks to http://localhost:3000/api/v1)
```

### Build, Lint, Type Check

```sh
pnpm build          # all apps + services + worker
pnpm lint
pnpm check-types
```

## Project Structure

```
outreachOS/
├── apps/
│   ├── api/            # Express 5 gateway (port 3000)
│   ├── docs/           # Next.js docs site (port 3001)
│   └── web/            # Vite React SPA (port 5173)
├── services/
│   ├── auth/           # Auth + profile (3101)
│   ├── campaigns/      # Campaigns/companies/templates/CSV (3102)
│   ├── email/          # Emails, accounts, tracking (3103)
│   ├── ai/             # AI providers + usage (3104)
│   └── analytics/      # Dashboard/analytics/queue/notifications (3105)
├── workers/
│   └── pipeline/       # BullMQ research/generate/send workers
├── packages/
│   ├── ui/             # Shared React components
│   ├── backend/        # Shared service helpers
│   ├── contracts/      # Shared API types + validation
│   ├── db/             # Prisma schema + migrations + seed
│   ├── eslint-config/  # Shared ESLint configs
│   └── typescript-config/  # Shared TS configs
├── docker/             # Docker configs (future)
├── docs/
│   ├── assets/prototype/  # UI prototype (AI spec, not maintained)
│   └── ...              # Project documentation
├── AGENTS.md           # Shared context for AI agents
├── CHANGELOG.md        # Log of all changes
├── turbo.json          # Turborepo config
└── pnpm-workspace.yaml # pnpm workspace config
```

## Tech Stack

- **Runtime:** Node.js >= 18
- **Package Manager:** pnpm 9.x
- **Monorepo:** Turborepo
- **Language:** TypeScript 5.9.2 (strict)
- **API:** Express 5 (gateway + service mesh), ESM
- **Database:** PostgreSQL via Prisma (`packages/db`)
- **Queue:** Redis + BullMQ
- **Auth:** JWT (jose) + Redis-backed revocation; OAuth 2.0 for email accounts
- **Frontend:** React 19, Vite 8, Tailwind CSS 3, react-router-dom
- **Linting:** ESLint
- **Formatting:** Prettier