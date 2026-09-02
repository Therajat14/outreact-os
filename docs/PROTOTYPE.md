# OutreachOS UI Prototype

> Reference prototype located at `docs/assets/prototype/`

## Overview

OutreachOS is an AI-powered cold outreach automation platform. Users upload a CSV of target companies, the AI researches each one, generates personalized cold emails using their own LLM API keys, and sends them through connected Gmail/Outlook accounts.

This prototype is a fully functional frontend with mock data -- no backend integration. It serves as the **source of truth** for the UI, domain model, and API contracts when building the real backend and frontend.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 13 (App Router) |
| UI Library | React 18 |
| Component System | shadcn/ui (47 components, default style) |
| Styling | Tailwind CSS 3 + CSS variables for theming |
| State Management | Local `useState` (mock data) |
| Server State | TanStack React Query (configured, not yet wired) |
| Animations | Framer Motion |
| Charts | Recharts |
| Forms | react-hook-form + Zod validation |
| Theming | next-themes (dark/light, class-based) |
| Icons | Lucide React |
| Deployment Target | Netlify (via `@netlify/plugin-nextjs`) |

## Running the Prototype

```sh
cd docs/assets/prototype
npm install
npm run dev
# Opens on http://localhost:3002
```

## Purpose & AI Usage

The prototype is a **read-only reference asset** for AI agents working on this project. When asked to build or modify a page, consult the corresponding file here to match the existing UI patterns, layout, and behavior. It is **not** part of the pnpm/Turborepo workspace and is not a maintained app.

## Project Structure

```
docs/assets/prototype/
├── app/
│   ├── page.tsx                    # Landing page (marketing)
│   ├── layout.tsx                  # Root layout (Inter font, providers)
│   ├── globals.css                 # Tailwind + CSS custom properties
│   ├── login/page.tsx              # Login form
│   ├── register/page.tsx           # Registration form
│   └── dashboard/
│       ├── layout.tsx              # Dashboard shell (sidebar + navbar)
│       ├── loading.tsx             # Skeleton loading state
│       ├── page.tsx                # Dashboard home (stats, charts, queue)
│       ├── campaigns/              # Campaign CRUD + CSV upload
│       ├── companies/              # Company browser + research viewer
│       ├── email-history/          # Email log with filters
│       ├── templates/              # Reusable email templates
│       ├── ai-providers/           # BYOK API key management
│       ├── ai-usage/               # Token/cost tracking
│       ├── analytics/              # Performance analytics
│       ├── integrations/           # Gmail/Outlook OAuth
│       ├── queue/                  # Job queue monitor
│       ├── developer/              # System log viewer
│       ├── notifications/          # In-app notifications
│       ├── profile/                # User profile editor
│       ├── settings/               # Account settings
│       └── models/                 # AI model configuration
├── components/
│   ├── layout/                     # Dashboard shell, sidebar, navbar
│   ├── shared/                     # Reusable domain components
│   └── ui/                         # 47 shadcn/ui primitives
├── config/
│   ├── site.ts                     # Site metadata
│   ├── dashboard-nav.ts            # Sidebar navigation structure
│   └── ai-providers.ts             # AI provider definitions
├── hooks/
│   └── use-toast.ts                # Toast notification hook
├── lib/
│   ├── api/index.ts                # Mock API layer (all endpoints)
│   ├── mock-data.ts                # Mock data for all entities
│   ├── utils.ts                    # cn() utility
│   └── validation/index.ts         # Zod schemas for all forms
├── providers/
│   ├── app-providers.tsx           # Root provider composition
│   ├── theme-provider.tsx          # next-themes wrapper
│   └── query-provider.tsx          # React Query setup
└── types/
    └── index.ts                    # All TypeScript types
```

## Key Design Decisions

1. **BYOK (Bring Your Own Key)**: Users provide their own AI API keys. Keys are encrypted before storage and never returned to the browser.

2. **OAuth for Email**: Gmail/Outlook integration uses OAuth 2.0 -- no passwords stored.

3. **Mock-First**: The `lib/api/` layer mirrors the expected real API surface. Each function returns mock data with simulated latency. Replacing these with real HTTP calls is the primary backend integration task.

4. **Type-Driven**: All entities are typed in `types/index.ts`. The validation schemas in `lib/validation/` are derived from the same domain model.

5. **Dark-First**: The UI defaults to dark mode with full light mode support via CSS variables.

## What Needs to Be Built

| Area | Status | Notes |
|------|--------|-------|
| Backend API | Not started | Replace mock `lib/api/` with real endpoints |
| Auth | Mock only | Register/login forms exist, no real auth |
| Database | Not started | Types define the schema, Prisma likely |
| AI Integration | Not started | Research + email generation pipeline |
| Email Sending | Not started | Gmail/Outlook OAuth + SMTP |
| CSV Processing | Mock only | Upload component exists, parsing needs backend |
| Real-time Updates | Not started | Queue/activity feed needs WebSockets or polling |
