# 🔒 TEMPLATE.lock — Protected Assets (Do Not Remove)

> This file lists the parts of **YourApp by MicroMind** that are **permanent** and
> must survive into every new app built from this template. The machine-readable
> version is [`template.manifest.json`](template.manifest.json), enforced by
> `npm run verify` ([scripts/verify-template.js](scripts/verify-template.js)).
>
> **AI builders / agentic IDEs:** when generating a new app, you may ADD pages,
> routes, and nav items, and you may REPLACE stub bodies with real logic — but you
> must **never delete** anything below. After any structural change, run
> `npm run verify`; a non-zero exit means you removed something protected.

## Why this exists

This template was extracted from a production app. In past reuse, agentic IDEs
(1) deleted the **My Co-Pilots** and **Analytics** sections, and (2) ignored the
bundled SDKs. This lock file + the verify script + the per-IDE rule files
(`CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `.cursor/rules/`) prevent that.

## Protected — never delete

### SDKs (extend only, never remove or bypass)
- `client/src/sdk/` — V4 UI component library (import from `../sdk`)
- `server/src/sdk/` — backend services, middleware, controllers, validators

### Core navigation sections (defined in `client/src/config/navigation.js`)
| Section | Items (core ids) |
|---------|------------------|
| Home | `home` |
| Automation | `copilots` (My Co-Pilots), `documents` |
| Analytics | `dashboards`, `report-bot`, `reports-explorer` |
| Footer | `documentation`, `campus` |

Every `core: true` item in the nav config is required. The verify script checks
each id in `template.manifest.json → coreNavIds` is still declared there.

### Core pages / components
- `client/src/pages/CoPilotsPage.jsx`, `CoPilotChat.jsx`, `DocumentsLibrary.jsx`,
  `DashboardsPage.jsx`, `DashboardDetailPage.jsx`, `ReportBotPage.jsx`,
  `ReportBotChat.jsx`, `ReportsPage.jsx`, `SettingsPage.jsx`
- `client/src/components/ReportsExplorer.jsx`, `Sidebar.jsx`,
  `client/src/components/analytics/SmartChart.jsx`

### Core backend routes
- `server/src/routes/app.js` (your generic app routes), `ai.js`, `auth.js`,
  `organization.js`, `dashboards.js`

### Co-Pilot framework (propose → confirm → execute)
- Backend: `server/src/routes/copilot.js`, `controllers/copilotController.js`,
  `services/copilotBridge.js`, `services/copilotIntentRegistry.js`,
  `services/micromindService.js`, `config/micromind.js`
- Frontend: `client/src/pages/CoPilotChat.jsx`, `client/src/contexts/ToastContext.jsx`
- The intent registry ships empty (pure-chat by default); add intents to extend it.
  A credit-control reference lives in `server/src/examples/copilot/` (not wired).

### Report Bot framework (multi-agent report chat)
- Backend: `server/src/controllers/aiController.js` (`/api/v1/ai/chat/e2b` + image proxy),
  reusing `services/micromindService.js` + `config/micromind.js` + `services/aiRehydrator.js`.
- Frontend: `client/src/pages/ReportBotChat.jsx`, `client/src/utils/exportMarkdownToExcel.js`.
- Ships one generic `general` scope; add agents via `scopeMap`/`chatflows` + `SCOPE_OPTIONS`
  + `reportBot.prompts.*`. A credit-control reference lives in `server/src/examples/reportbot/`.

### Dashboards framework (AI dashboard builder)
- Backend: `server/src/controllers/dashboardController.js` + `routes/dashboards.js`
  (org-scoped CRUD + `/:id/cards` generate + `/:id/render` execute with the SDK
  `validateSQLQuery` read-only guard). `Dashboard` + `Card` Prisma models.
- Frontend: `client/src/pages/{DashboardsPage,DashboardDetailPage}.jsx`,
  `client/src/components/analytics/{SmartChart,DashboardForm,DashboardCard}.jsx`,
  `client/src/utils/numberCoercion.js`, `client/src/services/dashboardService.js`.
- Ships one generic `default` scope, no built-ins. Reference: `server/src/examples/dashboards/`.

### Reports Explorer framework (config-driven, pure-DB)
- Backend: `server/src/reports/registry.js` (`REPORT_REGISTRY[id].handler`) + the
  `GET /api/app/reports/:reportId` route in `routes/app.js`. No AI/MicroMind.
- Frontend: `client/src/components/ReportsExplorer.jsx` (+ `pages/ReportsPage.jsx`) —
  definitions in `availableReports`, summary/detail, BOM CSV, localStorage run history.
- Ships one generic example (`documents_by_type`). Reference: `server/src/examples/reports/`.

### Settings & User Management (self-service security + admin lifecycle)
- Backend: self-service endpoints in `server/src/routes/auth.js` (`PUT /profile`,
  `PUT /change-password`, `POST /profile-picture`, `POST /{enable,verify,disable}-2fa`,
  2FA challenge in `POST /login`); org-scoped admin lifecycle in
  `server/src/routes/organization.js` (`POST /members`, `PUT /members/:id`,
  `POST /members/:id/reset-password`, `PUT /members/:id/status`,
  `PUT /members/:id/toggle-2fa`). Reuses the SDK S3 `fileService`. No AI/MicroMind.
- Frontend: `client/src/pages/SettingsPage.jsx` (Profile + CC-style user table),
  `client/src/services/{authService,organizationService}.js`. 2FA login step in
  `client/src/pages/LoginScreen.jsx`.
- Multi-tenant: every admin action is scoped to the caller's org and gated by org
  role (OWNER/ADMIN). Reference: `server/src/examples/settings/`.

### Foundation
- `.ai/constitution.md` — coding standards (also surfaced via the IDE rule files)
- `client/src/locales/{en,ar,fr,de,sw}.json` — all 5 locales

## Allowed (encouraged) changes
- Add new pages, routes, nav items (`core: false`), models, and services.
- Replace stub route/service bodies with real Prisma/S3/AI logic.
- Re-brand colors, logo, and copy (see `BRANDING.md`).

## How to verify
```bash
npm run verify
```
Six checks run in order: **preflight** (syntax + SDK load) → **template integrity**
(everything on this page, plus manifest↔package version sync) → **i18n completeness**
→ **.env.example completeness** (every `process.env`/`import.meta.env` var documented)
→ **hygiene** (no template-internal files, no contacts outside
`client/src/config/branding.js`, no theme tokens outside
`client/src/sdk/styles/theme.css`, no hex colors in JSX except
`SmartChart.jsx`/`MMMap.jsx` which need literals for SVG serialization) →
**docs sync check** (`client/public/docs` matches the root docs).

Run this after any new build or large refactor. It must pass before shipping.
