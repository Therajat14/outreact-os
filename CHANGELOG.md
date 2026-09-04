# Changelog

All notable changes to this project are documented here. Maintained by all AI agents and humans working on OutreachOS — see `AGENTS.md` (Documentation & Change-Log Policy).

Format: [Keep a Changelog](https://keepachangelog.com/) style. This project is pre-`1.0.0`; changes are added under `Unreleased` until a release is made.

## Unreleased

### Added
- `apps/web/` — ported the prototype landing page (`docs/assets/prototype/app/page.tsx`) into the Vite SPA as `src/pages/LandingPage.tsx`, wired it into `App.tsx`, and set up the design system baseline (Tailwind CSS 3, dark-first HSL design tokens in `src/globals.css`, Inter font, `postcss.config.js`, `tailwind.config.js`). Navigation links (`/login`, `/register`, `/dashboard`, section anchors) are plain anchors for now; routing comes later.
- `apps/web/src/config/ai-providers.ts` — ported the BYOK provider metadata (`AIProviderMeta`, `aiProviders`, `aiProviderMap`) from the prototype for use by the landing page and future AI provider pages.
- `packages/ui` — added shadcn-style primitives and a `cn()` helper: `button.tsx` (with variants + `asChild`), `card.tsx` (Card/CardHeader/CardTitle/CardDescription/CardContent/CardFooter), `badge.tsx`, and `cn.ts`. Switched the package to bundler module resolution since it is consumed via source by Vite/Next bundlers. Added deps: `class-variance-authority`, `clsx`, `tailwind-merge`, `@radix-ui/react-slot`.
- `apps/web` deps — added Tailwind CSS 3, PostCSS, `autoprefixer`, `lucide-react`, `framer-motion`, `@radix-ui/react-slot`, and linked `@repo/ui`.

### Changed
- `apps/docs/app/page.tsx` — updated the starter page's `@repo/ui/button` usage to match the new shadcn-style Button API (removed the `appName` prop).
- `apps/web/index.html` — set title to "OutreachOS — AI-Powered Outreach Automation", added meta description and Inter font preload.
- `README.md` — updated the `web` app description to reflect the landing page baseline.

### Changed
- `apps/web/src/pages/LandingPage.tsx` — UI polish pass to align with the reference prototype's design system: nav links get an animated underline on hover plus focus-visible rings; feature/provider/pricing cards get subtle hover lift and shadow refinements; the CTA card now includes a dots overlay; wrapped the page in `<MotionConfig reducedMotion="user"/>` so framer-motion respects the user's reduced-motion preference.
- `apps/web/src/globals.css` — added smooth scrolling for in-page anchor navigation, `scroll-margin-top` on section anchors (so the sticky nav doesn't cover headings), and a `prefers-reduced-motion` override.

### Fixed
- `apps/web` — fixed the landing page rendering as a black screen in Vite dev. Root cause: `@radix-ui/react-slot` was prebundled against `react@19.2.0` (pinned in `@repo/ui`), while the app used `react@19.2.8`, so two React instances were loaded and hooks calls crashed (`Cannot read properties of null (reading 'useCallback')`). Fix: aligned `@repo/ui`'s `react`/`react-dom` to `^19.2.8`, added `resolve.dedupe: ['react', 'react-dom']` to `apps/web/vite.config.ts`, and removed the redundant direct `@radix-ui/react-slot` dependency from `apps/web`.

### Removed
- `apps/web` — removed the default Vite starter files (`App.css`, `index.css`, demo assets, `public/icons.svg`).

### Added
- `opencode.json` — added a project-level opencode config with an `instructions` array so `AGENTS.md` and the `docs/` files are always loaded as context at the start of every opencode session in this project.
- `docs/assets/prototype/` — moved the UI prototype into `docs/assets/` as a clean reference asset for AI agents.
- `AGENTS.md` — added a Documentation & Change-Log Policy (agents must always update `docs/` and log changes in `CHANGELOG.md`) and a Production Best Practices section.
- `CHANGELOG.md` — started a running log of all project changes.
- `apps/api/` — reset to a minimal Express 5 + TypeScript app with a single `GET /health` endpoint; removed all prior Prisma/generated/agent scaffolding.
- `docs/` — created `DOMAIN-MODEL.md`, `API-SCHEMA.md`, `UI-PAGES.md`, `ARCHITECTURE.md`, and `PROTOTYPE.md` documenting the domain, API contracts, every UI page, architecture, and the reference prototype.

### Changed
- `README.md` — updated to reflect the clean baseline, the reference prototype location, and the current project status.

### Removed
- Deleted the root-level `reference/prototype/` folder in favor of `docs/assets/prototype/`.
- Removed stale Prisma schema, migrations, generated client, and agent-specific config from `apps/api/`.
- Removed the unused `package-lock.json` from the reference prototype (`docs/assets/prototype/`) since it is a read-only spec, not part of the pnpm workspace.
- Cleaned `apps/api/.gitignore` of the obsolete `/generated/prisma` entry; added `dist` build output.
