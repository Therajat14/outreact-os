# OutreachOS

AI-powered cold outreach automation platform. Upload a CSV of target companies, and OutreachOS researches each company, generates personalized cold emails using your own LLM API keys (BYOK), and sends them through your Gmail/Outlook accounts.

> **Current status:** Project is at a **clean baseline** with the first app surface built: the SPA renders the marketing landing page (ported from the prototype), the shared UI package has shadcn-style primitives, and the API exposes a health endpoint. All product features are to be built from scratch, using the UI prototype in `docs/assets/prototype/` as the spec.

## What's Inside

### Apps

| App | Stack | Port | Description |
|-----|-------|------|-------------|
| `api` | Express 5 + TypeScript | 3000 | REST API (currently just `GET /health`) |
| `docs` | Next.js 16 + React 19 | 3001 | Documentation site |
| `web` | Vite 8 + React 19 | 5173 | Client-side SPA (landing page, ported from prototype) |

### Packages

| Package | Description |
|---------|-------------|
| `@repo/ui` | Shared React component library |
| `@repo/eslint-config` | Shared ESLint configurations |
| `@repo/typescript-config` | Shared TypeScript configurations |

### Reference

| Path | Description |
|------|-------------|
| `docs/assets/prototype/` | Full UI prototype (Next.js 13, mock data) — the product spec for AI agents. Not in the workspace. |

### Placeholder Directories

| Directory | Purpose |
|-----------|---------|
| `services/` | Backend microservices (future) |
| `workers/` | Background workers / cron jobs (future) |
| `docker/` | Dockerfiles and compose configs (future) |

## Documentation

| Doc | Contents |
|-----|----------|
| [docs/PROTOTYPE.md](docs/PROTOTYPE.md) | Overview of the UI prototype (`docs/assets/prototype/`) |
| [docs/DOMAIN-MODEL.md](docs/DOMAIN-MODEL.md) | Database/domain entities, types, and relations |
| [docs/API-SCHEMA.md](docs/API-SCHEMA.md) | API endpoints, contracts, and validation schemas |
| [docs/UI-PAGES.md](docs/UI-PAGES.md) | Every page in the app with features and interactions |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Monorepo structure, tech stack, and migration path |
| [CHANGELOG.md](CHANGELOG.md) | Running log of all changes |

## Getting Started

### Prerequisites

- Node.js >= 18
- pnpm 9.x

### Install

```sh
pnpm install
```

### Development

```sh
pnpm dev               # Run all apps via Turborepo
pnpm dev --filter=api  # API only (port 3000)
pnpm dev --filter=web  # Web SPA only (port 5173)
pnpm dev --filter=docs # Docs only (port 3001)
```

### Build, Lint, Type Check

```sh
pnpm build
pnpm lint
pnpm check-types
```

## Project Structure

```
outreachOS/
├── apps/
│   ├── api/            # Express REST API (health endpoint)
│   ├── docs/           # Next.js docs site
│   └── web/            # Vite React SPA
├── packages/
│   ├── ui/             # Shared React components
│   ├── eslint-config/  # Shared ESLint configs
│   └── typescript-config/  # Shared TS configs
├── docs/
│   ├── assets/prototype/  # UI prototype (AI spec, not maintained)
│   └── ...              # Project documentation
├── services/           # Microservices (empty)
├── workers/            # Background workers (empty)
├── docker/             # Docker configs (empty)
├── AGENTS.md           # Shared context for AI agents
├── CHANGELOG.md        # Log of all changes
├── turbo.json          # Turborepo config
├── turbo.json          # Turborepo config
├── pnpm-workspace.yaml # pnpm workspace config
└── package.json        # Root package.json
```

## Tech Stack

- **Runtime:** Node.js >= 18
- **Package Manager:** pnpm 9.x
- **Monorepo:** Turborepo
- **Language:** TypeScript 5.9.2 (strict)
- **API:** Express 5, ESM
- **Frontend:** React 19, Vite 8, Next.js 16
- **Linting:** ESLint
- **Formatting:** Prettier
