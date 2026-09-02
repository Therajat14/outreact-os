# Architecture

## Monorepo Layout

```
outreachOS/
├── apps/
│   ├── api/              # Express 5 REST API (port 3000)
│   ├── docs/             # Next.js 16 docs site (port 3001)
│   ├── web/              # Vite 8 + React 19 SPA (port 5173)
├── packages/
│   ├── ui/               # Shared React components
│   ├── eslint-config/    # Shared ESLint configs
│   └── typescript-config/# Shared TS configs
├── docs/
│   ├── assets/prototype/ # UI reference prototype (AI spec, not maintained)
│   ├── DOMAIN-MODEL.md
│   ├── API-SCHEMA.md
│   ├── UI-PAGES.md
│   ├── ARCHITECTURE.md
│   └── PROTOTYPE.md
├── services/             # Backend microservices (future)
├── workers/              # Background workers / cron (future)
├── docker/               # Dockerfiles and compose (future)
├── AGENTS.md             # Shared context for AI agents
├── CHANGELOG.md          # Running log of all changes
└── turbo.json            # Turborepo config
```

**Package manager:** pnpm 9.x with workspaces
**Monorepo tool:** Turborepo

## Prototype → Production Mapping

The prototype (`docs/assets/prototype/`) is the **source of truth** for:

1. **Domain model** → `types/index.ts` maps directly to database schema
2. **API contract** → `lib/api/index.ts` defines every endpoint signature
3. **Validation rules** → `lib/validation/index.ts` defines all form validation
4. **UI behavior** → Every page shows exact layout, interactions, and data flow
5. **Navigation structure** → `config/dashboard-nav.ts` defines the app topology

### Migration Path

| Prototype Layer | Production Replacement |
|----------------|----------------------|
| `lib/api/*.ts` (mock) | Real Express routes in `apps/api/` |
| `lib/mock-data.ts` | Database queries (Prisma recommended) |
| `types/index.ts` | Shared types in `packages/` or generated from schema |
| `lib/validation/index.ts` | Shared validation (Zod schemas on both client + server) |
| `components/ui/*` (47 shadcn/ui) | Move to `packages/ui/` for sharing |
| `components/shared/*` | Move to `packages/ui/` for sharing |
| `components/layout/*` | Keep in `apps/web/` (app-specific layout) |
| `providers/*` | Keep in `apps/web/` |
| `config/*` | Split: shared → `packages/`, app-specific → `apps/web/` |

## Tech Stack

### Frontend (Production)

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | React 19 + Vite 8 | SPA in `apps/web/` |
| UI | shadcn/ui + Tailwind CSS | Move shared components to `packages/ui/` |
| State | Zustand or Jotai | For client state |
| Server State | TanStack React Query | Already configured in prototype |
| Forms | react-hook-form + Zod | Already configured in prototype |
| Charts | Recharts | Already used in prototype |
| Animations | Framer Motion | Already used in prototype |

### Backend (Production)

| Layer | Technology | Notes |
|-------|-----------|-------|
| Runtime | Node.js >= 18 | |
| Framework | Express 5 + TypeScript | In `apps/api/` |
| ORM | Prisma | Types map to schema |
| Database | PostgreSQL | Primary data store |
| Auth | JWT + OAuth 2.0 | For email provider integration |
| Queue | BullMQ or custom | For email sending pipeline |
| AI | Provider SDKs | OpenAI, Anthropic, Google, Groq, DeepSeek |

### Shared Packages

| Package | Purpose |
|---------|---------|
| `@repo/ui` | React components (shadcn/ui + shared components) |
| `@repo/eslint-config` | ESLint rules |
| `@repo/typescript-config` | TypeScript configs |

## Data Flow

```
CSV Upload → Parse & Validate → Create Companies
                                        ↓
                              AI Research (web scraping + LLM)
                                        ↓
                              ResearchResult stored
                                        ↓
                              Email Generation (LLM + prompt template)
                                        ↓
                              GeneratedEmail → Pending Review
                                        ↓
                              User Approves → Queued
                                        ↓
                              Send via Gmail/Outlook OAuth
                                        ↓
                              Track: sent, opened, replied, bounced
```

## AI Pipeline

1. **Research Phase**: For each company, the AI gathers:
   - Company overview, mission, products
   - Industry and technologies used
   - Hiring information, recent news
   - Sources for transparency

2. **Generation Phase**: Using research context + user profile + prompt template:
   - Personalized subject line
   - Personalized email body
   - Token usage tracked per email

3. **Sending Phase**:
   - Respects daily limits and email delays
   - Only sends during configured working hours
   - Smart delays between sends
   - Bounce/spam detection

## Security Model

- **API Keys**: Encrypted at rest, masked in UI, never returned to browser
- **Email Auth**: OAuth 2.0 only (no passwords stored)
- **User Data**: Isolated per account
- **Validation**: Zod schemas on both client and server

## Design System

- **Theme**: Dark-first with full light mode support
- **Colors**: HSL CSS variables with semantic tokens (primary, success, warning, destructive)
- **Components**: shadcn/ui default style, 12px border radius
- **Typography**: Inter font family
- **Animations**: Framer Motion for page transitions and micro-interactions
