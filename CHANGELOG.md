# Changelog

All notable changes to this project are documented here. Maintained by all AI agents and humans working on OutreachOS — see `AGENTS.md` (Documentation & Change-Log Policy).

Format: [Keep a Changelog](https://keepachangelog.com/) style. This project is pre-`1.0.0`; changes are added under `Unreleased` until a release is made.

## Unreleased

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
