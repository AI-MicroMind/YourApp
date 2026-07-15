# GEMINI.md — YourApp by MicroMind

Guidance for Gemini / Google Antigravity when building on this full-stack SAAS
**base template** (React + Vite client, Node/Express + Prisma server).
Authoritative standards: **[`.ai/constitution.md`](.ai/constitution.md)** — read before coding.
Identical rules for all agents are in [`AGENTS.md`](AGENTS.md).

---

## 🚫 NON-NEGOTIABLE

1. **Use the bundled SDKs; never hand-roll primitives.**
   - Frontend UI → `import { MMCard, MMButton, MMTable } from '../sdk'`.
   - Backend → `const { success } = require('../sdk')`.
2. **Never delete `client/src/sdk/` or `server/src/sdk/`.** Extend only.
3. **Never remove core nav sections or pages**: **My Co-Pilots**, **Documents**, and the
   **Analytics** group (**Dashboards**, **Report Bot**, **Reports Explorer**), plus
   **Documentation** and **Campus** — declared `core: true` in
   [`client/src/config/navigation.js`](client/src/config/navigation.js). See [`TEMPLATE.lock.md`](TEMPLATE.lock.md).
4. **Run `npm run verify` after structural changes.** Six checks: preflight →
   template integrity → i18n → `.env.example` completeness → hygiene (no contacts
   outside `branding.js`, no theme tokens outside `theme.css`, no hex in JSX,
   theme palette contract) → docs sync. Must pass before finishing.

## ✅ Core rules (constitution summary)
- CSS variables only — no hardcoded colors; tokens live ONLY in
  `client/src/sdk/styles/theme.css` (all 7 palettes included; dark/light via
  `data-theme`, brand palette via `data-palette`).
- `useTranslation()` everywhere; add new keys to all 5 locales (`en, ar, fr, de, sw`).
- Scope every query by `organizationId` (multi-tenant).
- API calls via the services layer (`client/src/services/` — `appService.js` for your
  app's endpoints); backend routes in `server/src/routes/app.js` (mounted `/api/app`)
  — replace stubs with Prisma via `getPrisma()` (`require('../sdk/database/client')`),
  never `new PrismaClient()`. Auth via the SDK `authenticateJWT` only.
- App identity & contacts live in `client/src/config/branding.js` — never hardcode
  contacts elsewhere.
- Headings `var(--heading-font)`, body `var(--font-family)`; match Executive Gold design
  (the default palette); test dark AND light mode (and ideally a second palette).

## Add a feature
Page → route (`App.jsx`) → nav item (`core:false` in `config/navigation.js`) →
translations (5 locales) → backend route + `appService.js` → **`npm run verify`**.

## Build from the Blueprint (recommended)
The app's spec lives in **`.ai/blueprint/`** — 9 staged files (ideation & evidence →
customer → triggers → goal → objectives → functions → configuration → ERD → UX), lifecycle
`empty → draft → approved`; only `approved` stages are build inputs. Start at
`.ai/blueprint/README.md` and follow each stage file's embedded Agent-instructions
block — self-guiding for ANY coding agent (Claude Code additionally ships skills for
it). Building from the Blueprint always follows the feature path above.

Root scripts: `npm run setup` / `dev` / `db:setup` / `verify` / `sync-docs` / `release-check`.
