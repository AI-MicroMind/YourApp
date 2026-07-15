# Changelog

All notable changes to the YourApp by MicroMind will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [1.4.1] — 2026-07-15

### 🧭 Method

- **Stage 00 — Ideation & Evidence** (`.ai/blueprint/00-ideation.md`): a divergent pre-spec stage — 3–7 candidate problems → selection rubric (severity/frequency/access/proximity + envelope gate) → field-validation plan → dated evidence log (verbatim original-language quotes, observed workarounds) → persevere/pivot/stop decision. **Never a build input**: `approved` means exactly one thing — the licence to start stage 01. Closes the gap where interviewing an unvalidated idea produced confident fiction. **Operating-founder fast path**: same evidence bar, filled in one session from lived incidents (no "skipped" status).
- **Stage-01 readiness triage**: before the first interview question, the owner must name one real person/role they personally saw struggle with the problem — hypothetical answers route to Stage 00.
- Stage 00 is surface-agnostic by design: it needs no IDE and may run in a coding agent or on any MicroMind-Core-connected chat surface.

### 🛠️ Skills

- `blueprint` (orchestrator): new **Analyze — cross-stage consistency pass** (11 ordered checks: actors, moments, roles, objective↔function orphans, agent-action/confirm-required flag rule, page↔function reachability both ways, ERD noun coverage, configuration validity, SDK-barrel/nav rules, 00-never-cited) reported as an ERROR/WARN findings table — report-only, fixes go through re-interviews. New routing rules: 00-in-fieldwork progress reporting, and an Analyze offer once everything is approved and nothing is built. Stage range now 00→08 (fixing a latent file-count off-by-one).
- `blueprint-interview`: **clarify coverage sweep** — before asking anything, silently sweep six ambiguity classes (actors & roles, data & lifecycle, permissions & visibility, edge cases, design-changing non-functionals, integration boundaries) and spend the unchanged ≤6-question budget on the material gaps only, stating assumptions for the rest. Triggers now include "I don't have an idea yet".

### 📚 Docs

- Blueprint README: Stage-00 row, never-a-build-input rule, and a new "Relation to other spec workflows" note — the coverage sweep and Analyze pass are patterns adapted from GitHub's spec-kit (MIT); spec-kit itself is deliberately not layered onto this template (its plan phase re-decides what the fixed stack already decides).
- Stage counts updated across CLAUDE.md / AGENTS.md / GEMINI.md / AI_AGENTS_GUIDE.md / README.md.

---

## [1.4.0] — 2026-07-14

### 🧭 Blueprint Skill Pack

- **`.ai/blueprint/` — the app's spec, readable by humans and agents.** A method README plus 8 staged files (customer profile → trigger moments → goal → objectives → business functions → configuration → ERD → UX) with a frontmatter lifecycle (`empty → draft → approved`); only `approved` stages are build inputs. **IDE-agnostic by design**: every stage embeds its own "Agent instructions" block, so any coding agent (Claude Code, Codex, Antigravity, Cursor, …) can run the guided founder interview and build from the result — always through the template's 7-step feature path, always gated by `npm run verify`.
- **Four Claude Code project skills** (`.claude/skills/`): `blueprint` (status table + next-step recommendation + self-heals a broken `.ai/blueprint/` from bundled templates), `blueprint-interview` (fills one stage per run via a ≤6-question interview, owner approval flips draft→approved), `blueprint-erd` (stages 05+07 → tenancy-correct Prisma models + migration + upsert seed, with a safe degraded path when no `DATABASE_URL` is configured), `blueprint-build` (ONE function/page end-to-end through the 7-step path, recorded in the spec's `built:` ledgers).
- **Build-progress ledgers**: `built:` frontmatter on stages 05/08 and an "Applied migrations" section on stage 07 record exactly what has been implemented — any agent can tell spec from reality without reading code.
- **MCP-ready metadata**: each business function carries `agent-action` / `confirm-required` flags — the future manifest of AI-agent-callable actions (MicroMind Core). Metadata only; no agent-execution code ships in this release.

### 📚 Docs

- CLAUDE.md / AGENTS.md / GEMINI.md / `.cursor/rules/yourapp.mdc` gained a "Build from the Blueprint" section pointing agents at `.ai/blueprint/`.
- AI_AGENTS_GUIDE.md: new documentation-index entry for the Blueprint and a new first common task ("Build from the Blueprint"); README "What You Get" lists the Blueprint.

### 🛠️ Guardrails

- `template.manifest.json` protects 3 new paths: `.ai/blueprint`, `.ai/blueprint/README.md`, `.claude/skills` — deleting the method or the skills now fails `npm run verify`.

---

## [1.3.0] — 2026-07-11

### 🎨 Client & SDK

- **Multi-theme system** — two independent axes on `<html>`: `data-theme` (dark/light mode) × `data-palette` (brand family). **7 built-in palettes**: Executive Gold (default), Corporate Sapphire, Graphite, Operatives Teal (B2B) + Coral Sunset, Violet Pop, Mint Fresh (B2C — rounder radii, soft shadows, warmer tints). All token blocks live in `client/src/sdk/styles/theme.css`; adding a palette = two CSS blocks + one registry entry in `client/src/config/themes.js`.
- **New light default is gold-on-ivory** (brand-consistent with the dark default). The v1.2 teal light theme is preserved verbatim as the `teal` palette's light variant — **existing users are migrated automatically** (a stored `theme=light` without a stored `palette` resolves to `teal`, pixel-identical to before).
- **`ThemeContext`** (`client/src/contexts/ThemeContext.jsx`) is the single owner of theme state (localStorage `theme` + `palette`; storage-blocked-safe). Fixes the v1.2 desync where the Sidebar and Settings each held independent theme state. Sidebar button is now a mode-only day/night flip within the active palette.
- **Theme gallery in Settings → Appearance** (`client/src/components/ThemePicker.jsx`) — palette cards grouped Business/Consumer; previews resolve each palette's real tokens via scoped `data-theme`/`data-palette` attributes (no color literals in JSX). Fully i18n'd (×5 locales).
- **SmartChart is theme-aware** — chart series/grid/tick/export colors resolve from the active theme's computed tokens instead of a fixed gold ramp (recharts SVG attributes can't consume `var()`).
- Removed dead `.gold-marker-icon` gold filter from `index.css`.

### 🛠️ Tooling

- **Hygiene check gained a 5th sub-check: theme palette contract** — every palette registered in `themes.js` must define the full 16-token contract in `theme.css` for both modes (and vice versa), and palette blocks must sit below the base blocks (equal CSS specificity — file order decides). A half-finished theme now fails `npm run verify`.

---

## [1.2.0] — 2026-07-10

### 🔒 Security

- **All `/api/v1/ai` routes now require authentication** — the generic chat proxy was previously anonymous.
- **helmet** enabled; **CORS** honors the `CORS_ORIGIN` env var (comma-separated list or `*`; default `http://localhost:5173`); JSON body limit set to **1 MB**.
- **Rate limiting** (in-memory, per IP): auth endpoints (login/register/forgot/reset/accept-invite) 5 attempts / 15 min; AI + Co-Pilot routes 100 req/min. Redis-backed limiting is the recommended production upgrade path for multi-instance deployments.
- **Password policy unified** — min 8 chars with uppercase + lowercase + number (SDK `validators/auth.js` `validatePassword`), enforced on register, change-password, accept-invite, reset-password, and admin member-reset. **Breaking for newly set passwords only** — existing passwords keep working.
- **JWT_SECRET is mandatory** — the server refuses to boot if it is missing or shorter than 32 characters.
- JWT org claim now prefers `user.currentOrganizationId`; dashboard `/render` **rejects** AI-generated SQL lacking an `organizationId` filter (tenant scoping is mandatory, not a warning); dashboard layout updates only touch cards belonging to that dashboard; AI UUID→name rehydration is scoped to the caller's org.

### 🖥️ Server

- **One PrismaClient**: `const { getPrisma } = require('../sdk/database/client')` — never `new PrismaClient()` in app code.
- **One auth middleware**: the SDK `authenticateJWT` replaces all copy-pasted inline `authCheck`/`requireAuth` variants.
- SDK `errorHandler` + `notFoundHandler` are mounted in `index.js`; error bodies are `{ success: false, error: "<short label>", message, timestamp }` (success response shapes unchanged).
- **Plan definitions single source**: `server/src/config/planConfig.js` (FREE: 3 members / 1 GB / 1 Co-Pilot / 50 docs / 2 dashboards; STARTER: 5 / 5 GB / 2 / 200 / 5; PRO $29.99/mo: 25 / 50 GB / 10 / unlimited; ENTERPRISE $99.99/mo: unlimited). `utils/subscriptionPlans.js` derives from it.
- Active email transport is `server/src/services/emailService.js` (Resend / SMTP / console fallback); the SDK SendGrid variant remains an unwired alternative.
- Seed is re-run-safe; demo org 2 renamed **"Demo Labs"** (slug `demo-labs`, owner `jane@example.com`).

### 🎨 Client & SDK

- **New V4 SDK components**: `MMSpinner` (sm/md/lg, label, fullPage), `MMModal` (isOpen/onClose/title/footer/size/closeOnBackdrop, Escape handling), `MMToast` + `MMToastStack` (success/error/warning/info), `MMEmptyState` (icon/title/subtitle/actionLabel/onAction). `MMSelect` gained `icon` and `style` props. The barrel now exports 20 components.
- **Theme single source**: `client/src/sdk/styles/theme.css`, imported by `main.jsx` before `index.css` (which now holds only global element styles). New tokens: `--bg-sidebar`, `--danger-rgb`/`--warning-rgb`/`--success-rgb`/`--info-rgb`, `--accent-emerald`(+rgb), `--accent-rose`(+rgb), `--overlay`, `--shadow-drawer`, `--radius-sm/md/lg`, `--z-dropdown/modal/toast`, `--font-mono`.
- **`client/src/config/branding.js`** is the single place for app identity + contacts (appName, tagline, logoPath, supportEmail, websiteUrl, communityUrl, socials) — read by the Campus contact cards, sidebar brand, auth-page headers, and loading screen. Hardcoding contacts elsewhere fails verify.
- `ToastContext` keeps its `useToast()` API (showToast/showConfirm/showPrompt) but renders the SDK `MMToastStack`/`MMModal` internally.
- New services on the shared axios instance: `copilotService.js` and `aiService.js` — the chat pages no longer use raw `fetch`.
- The 5 auth pages are fully i18n'd (`auth.*` namespace; 610 keys per locale × 5).
- Removed dead code: `components/CustomSelect.jsx` (use `MMSelect`), `ManagerLayout.jsx` (routes use `AppLayout` directly), `OfflineBanner.jsx`, `OrganizationSwitcher.jsx`, `contexts/toast.css`.

### 🛠️ Tooling & Distribution

- The template is distributed as a **folder copy** (no git repository). New-app flow: copy folder → `node scripts/init-app.js --name "My App"` → `npm run setup` → configure `server/.env` → `npm run db:setup` → `npm run dev`.
- **`scripts/init-app.js`**: renames packages/title/banner, deletes template-internal files, stamps `app.meta.json` with the template version, runs verify; idempotent; supports `--dry-run`.
- **Baseline migration committed** (`server/prisma/migrations/000000000000_init/`), so `prisma migrate deploy` works on a fresh database. **Databases created before 1.2.0 with `prisma db push`**: run once `npx prisma migrate resolve --applied 000000000000_init` before using `migrate deploy`.
- New root npm scripts: `setup`, `dev` (server + client together via `scripts/dev.js`), `db:setup`, `init-app`, `sync-docs` / `sync-docs:check`, `release-check` (fresh-copy install/build/boot gate; `--with-db "<url>"` adds migrate + seed + login smoke), `lint` (advisory ESLint).
- **`npm run verify` now runs six checks**: preflight (syntax + SDK load) → template integrity (incl. manifest↔package version sync) → i18n completeness → `.env.example` completeness (every `process.env`/`import.meta.env` var documented) → hygiene (no internal files, no contacts outside `branding.js`, no theme tokens outside `theme.css`, no hex colors in JSX except `SmartChart.jsx`/`MMMap.jsx`) → docs sync check.
- Node >= 18.18 required (engines + `.nvmrc` = 20). Lockfiles committed; `npm ci` supported.

### 📚 Docs

- All root docs updated to the folder-copy distribution flow, the six-check verify gate, the real SDK component list, correct demo credentials (`admin@acme.com` / `user@acme.com` / `jane@example.com`), and `create.aimicromind.com` for API keys.
- Docs are synced to the in-app hub with `npm run sync-docs` (checked by verify).

---

## [1.1.1] — 2026-06-29

### Fixed

- Boot blockers in fresh copies of the 1.1.0 template (server startup and dependency issues) — the template now installs and boots clean out of the box.

---

## [1.1.0] — 2026-06-28

### Added

- **Co-Pilot framework** (propose → confirm → execute): `POST /api/v1/copilot/propose` / `execute`, generic bridge + empty intent registry, credit-control reference example.
- **Report Bot framework**: scoped multi-agent report chat (`POST /api/v1/ai/chat/e2b`), Reports/Conversation modes, Excel export, image-artifact proxy.
- **AI Dashboard builder**: dashboards hold cards generated from natural-language questions; read-only SQL render guard (`validateSQLQuery`).
- **Reports Explorer**: config-driven, pure-DB report runner (`server/src/reports/registry.js` + `GET /api/app/reports/:reportId`), BOM CSV export, localStorage run history.
- **Template guardrails**: `template.manifest.json` + `TEMPLATE.lock.md` + `scripts/verify-template.js`, config-driven navigation (`client/src/config/navigation.js` with `core: true` items), per-IDE rule files (`CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `.cursor/rules/yourapp.mdc`).
- Settings & user management: self-service profile/password/2FA + org-scoped admin member lifecycle.

---

## [1.0.0] — 2026-02-16

### 🎉 Initial Release

The first public release of the YourApp by MicroMind — a full-stack PERN application with integrated MicroMind Core AI engine.

### Added

#### Core Platform

- Full-stack SAAS application (React + Node.js + PostgreSQL + Prisma)
- JWT authentication with 4 roles (Admin, Manager, User, Viewer)
- Multi-tenant architecture with subscription plans, quotas, and team management
- AWS S3 document management with media preview

#### Executive Gold Design System

- V4 UI SDK with 16 premium components (MMCard, MMButton, MMBadge, MMTable, MMSearch, MMSelect, MMFilterBar, MMPagination, MMInput, MMTextarea, MMCheckbox, MMSwitch, MMDrawer + the MMMap, MMCalendarBoard, and MMFileImport modules)
- Dark/light theme support
- Glassmorphic cards and micro-animations
- Fully responsive layouts

#### AI Integration

- MicroMind Core AI Co-Pilot chat interface
- Multi-agent orchestration support
- AI Report Bot for natural language report generation
- SQL Dashboard Builder with interactive visualizations

#### Internationalization

- 5 languages: English, Arabic (RTL), French, German, Swahili
- Automatic RTL layout switching
- Translation validation script (`scripts/check-i18n.js`)

#### Documentation Hub

- Built-in `/docs` page with 18 documentation files
- Categorized sidebar navigation with search
- 10 documentation categories including Getting Started, Deployment, Go-to-Market, SAAS Features, AI Integration, Example Apps, Frontend SDK, and Backend SDK
- 3 Go-to-Market guides: Extending Your App, Website & Marketing, Sales Flyers
- 5 Example App guides: Credit Control, Order Cycle, OTax, TeamSync, Oracle ERP Integration

#### Developer Experience

- AI constitution file (`.ai/constitution.md`) for coding standards
- 10-prompt Quick Start deployment guide
- Apache 2.0 license with NOTICE file
- Comprehensive `.env.example` with all configuration options

#### Pages Included

- Login & Authentication
- Dashboard (Home)
- Co-Pilots (AI Chat)
- Documents Library
- SQL Dashboards
- Report Bot
- Reports Explorer
- Documentation Hub
- Campus (Learning Tracks)
- Settings

---

*For upcoming releases, ask on [Discord](https://discord.gg/aimicromind).*
