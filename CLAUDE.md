# CLAUDE.md — YourApp by MicroMind

You are building on **YourApp by MicroMind**, a full-stack SAAS base template
(React + Vite client, Node/Express + Prisma server). Read this first, every session.

The complete standards live in **[`.ai/constitution.md`](.ai/constitution.md)** — read it
before writing code. This file is the non-negotiable summary.

---

## 🚫 NON-NEGOTIABLE — read before any change

1. **Use the SDKs. Never hand-roll primitives.**
   - Frontend: import UI from the V4 SDK barrel → `import { MMCard, MMButton, MMTable } from '../sdk'`. Do not create custom buttons/inputs/tables/cards.
   - Backend: use `server/src/sdk` (response helpers, middleware, services) → `const { success } = require('../sdk')`.
2. **Never delete the SDKs.** `client/src/sdk/` and `server/src/sdk/` are off-limits except to *extend* (add a new component following existing patterns).
3. **Never remove core navigation or pages.** The sections **My Co-Pilots**, **Documents**, and the **Analytics** group (**Dashboards**, **Report Bot**, **Reports Explorer**), plus **Documentation** and **Campus**, are permanent. They are declared in [`client/src/config/navigation.js`](client/src/config/navigation.js) with `core: true`. See [`TEMPLATE.lock.md`](TEMPLATE.lock.md).
4. **Verify after structural changes.** Run `npm run verify` — six checks: preflight → template integrity → i18n → `.env.example` completeness → hygiene (no contacts outside `branding.js`, no theme tokens outside `theme.css`, no hex in JSX, theme palette contract) → docs sync. It must pass before you finish. A non-zero exit means you broke something protected — restore it.

## ✅ The 13 core rules (from the constitution)

1. **CSS variables only** — never hardcode hex colors; tokens live ONLY in `client/src/sdk/styles/theme.css` (all 7 palettes included; dark/light via `data-theme`, palette via `data-palette`).
2. **`useTranslation()` for all user-facing text** — never hardcode strings.
3. **Scope every query by `organizationId`** — multi-tenant isolation is mandatory.
4. **Use SDK components** — import from `../sdk`, don't build your own primitives.
5. **Add new i18n keys to ALL 5 locales** — `en, ar, fr, de, sw`.
6. **Don't modify SDK files** unless extending the SDK itself.
7. **Use the services layer** (`client/src/services/` — `appService.js` for your app's endpoints) — no inline `fetch`/`axios`.
8. **Backend routes live in `server/src/routes/app.js`** (mounted at `/api/app`) — replace stubs with real Prisma queries via `getPrisma()` (`const { getPrisma } = require('../sdk/database/client')`) — never `new PrismaClient()`. Auth via the SDK `authenticateJWT` only.
9. **`var(--heading-font)` for headings, `var(--font-family)` for body.**
10. **Test in dark AND light mode (and ideally a second palette)** after visual changes.
11. **Run `npm run verify`** after editing pages (it includes the i18n check).
12. **Match the Executive Gold design** (the default palette) — reference Login/Home/Settings/Co-Pilots as the gold standard.
13. **App identity & contacts live in `client/src/config/branding.js`** — hardcoding contacts elsewhere fails verify.

## How to add a feature (the supported path)
1. Page → `client/src/pages/MyPage.jsx` (SDK components, CSS vars, `useTranslation`).
2. Route → `client/src/App.jsx`.
3. Nav → add an item (with `core: false`) to a section in `client/src/config/navigation.js`.
4. Translations → all 5 files in `client/src/locales/`.
5. Backend → endpoint in `server/src/routes/app.js`; client call in `appService.js`.
6. **Run `npm run verify`.**

## Build from the Blueprint (recommended)
The app's spec lives in **`.ai/blueprint/`** — 9 staged files (ideation & evidence →
customer → triggers → goal → objectives → functions → configuration → ERD → UX) with a status lifecycle
`empty → draft → approved`; only `approved` stages are build inputs. Start at
`.ai/blueprint/README.md`; every stage file embeds its own Agent-instructions block.
Claude Code skills: `blueprint` (status/next step), `blueprint-interview`,
`blueprint-erd`, `blueprint-build` — open your session at the repo ROOT so they are
discovered. Building from the Blueprint always follows the feature path above.

## What this template ships (already generic — keep)
Auth (5 i18n'd auth pages, rate-limited endpoints, unified password policy),
organizations/teams, subscriptions (`server/src/config/planConfig.js` is the plan source),
dashboards, authenticated AI proxy (`/api/v1/ai`), Co-Pilots, Report Bot, Reports
Explorer, Documents, multi-tenancy, i18n (5 locales), the two SDKs.
Stubs return empty data so the app runs; replace stub bodies as you build.

Useful root scripts: `npm run setup` (install), `npm run dev` (server + client),
`npm run db:setup` (migrate deploy + seed), `npm run verify`, `npm run sync-docs`
(after editing root docs), `npm run release-check`.
