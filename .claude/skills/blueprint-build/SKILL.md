---
name: blueprint-build
description: "Build ONE feature (a business function or page) end-to-end from the approved Blueprint, following the template's 7-step path - page, route, nav, i18n x5, endpoint, service, then npm run verify. Use when the user asks to build/implement/generate a feature, screen, or function from the blueprint."
---

# Blueprint build — one feature, end to end

Implement ONE item from the approved Blueprint: a stage-08 page, a stage-05 function, or
one page plus the functions that back it when they are inseparable. Follow the template's
7-step feature path exactly (`.ai/constitution.md`, "How to add a feature"). Converse in
the user's language.

## Preconditions

- Stages 05 and 08 are `approved`. A function that persists data needs its entities
  implemented first (stage 07 "Applied migrations" non-empty, or the models already in
  `server/prisma/schema.prisma`) — otherwise run `blueprint-erd` first.
- Pick ONE item: the user's choice, or offer the unbuilt items (present in the spec,
  absent from the `built:` ledgers) in stage order.

## The 7 steps — with the template's real patterns

1. **Page** → `client/src/pages/<Name>Page.jsx`
   - UI primitives ONLY from the SDK barrel: `import { MMCard, MMButton, MMTable } from '../sdk';`
     (stage 08 lists the full barrel). Never hand-roll buttons/inputs/tables/cards/modals.
   - Every user-facing string through i18n: `const { t } = useTranslation();` →
     `t('myFeature.title')`. No hardcoded English in JSX.
   - Feedback via the app toast: `const { showToast } = useToast();` (from
     `'../contexts/ToastContext'`) — e.g. `showToast(t('common.loadFailed'), 'error')` in
     catch blocks.
   - Colors: CSS variables only (`var(--primary)`, `var(--bg-card)`, …). A hex literal in
     JSX FAILS `npm run verify`. Headings use `var(--heading-font)`, body text
     `var(--font-family)`.
   - Normalize API envelopes like the exemplar page `DocumentsLibrary.jsx`:
     `const list = Array.isArray(res) ? res : (res?.data || []);`

2. **Route** → `client/src/App.jsx`
   - Lazy const alongside the existing ones:
     `const FleetBoardPage = lazy(() => import('./pages/FleetBoardPage'));`
   - Add `<Route path="/fleet" element={<FleetBoardPage />} />` INSIDE the
     `<Route element={<AppLayout />}>` block (the protected area).

3. **Nav** → `client/src/config/navigation.js`
   - Append to a section's `items` array (or push a new section object), e.g.:
     `{ id: 'fleet', labelKey: 'nav.fleet', defaultLabel: 'Fleet Board', path: '/fleet', icon: Truck, core: false, keywords: ['fleet', 'trucks'] }`
   - Import the icon from `lucide-react` in the header import.
   - NEVER remove or rename items with `core: true` or anything listed in `CORE_NAV_IDS`.

4. **i18n ×5** → `client/src/locales/{en,ar,fr,de,sw}.json`
   - Add the IDENTICAL key set to ALL FIVE files in the same change — the i18n check
     fails on missing AND extra keys, so partial updates break verify.
   - Nested JSON, real translations (Arabic in ar.json, French in fr.json, …), not
     English placeholders.

5. **Endpoint** → `server/src/routes/app.js` (mounted at `/api/app`)
   - `const { success, created } = require('../sdk');` is already imported. Get the DB
     via `const { getPrisma } = require('../sdk/database/client'); const prisma = getPrisma();`
     — NEVER `new PrismaClient()`.
   - `authenticateJWT` is already applied router-wide (`router.use(authenticateJWT)`) —
     do NOT re-add it per route.
   - EVERY query tenant-scoped: `where: { organizationId: req.user.organizationId }`;
     creates set `organizationId: req.user.organizationId` explicitly.
   - Enforce the function's stage-05 Permissions: `req.user.role` carries the UserRole
     (`ADMIN|MANAGER|USER|VIEWER`); OrgRole rules require an `OrganizationMember` lookup.
   - Async handlers use `try { ... } catch (err) { next(err); }` and respond via
     `success(res, data, 'message')` / `created(res, data, 'message')`.

6. **Service** → `client/src/services/appService.js`
   - Follow the file's style:
     `const getFleet = async (params = {}) => { const response = await api.get('/app/fleet', { params }); return response.data; };`
   - Add the method to the default-export object. Pages call the service — never inline
     `fetch`/`axios` in a page.

7. **Verify** → `npm run verify` at the repo root MUST pass before you are done. Fix what
   it flags; never bypass, weaken, or skip a check. If a dev server is available, load the
   page in dark AND light mode.

## Close out

- Record the work in the ledgers: append to stage 05's `built:` for each function and/or
  stage 08's `built:` for the page —
  `- id: <kebab-case name>` / `date: <today>` / `files: [<files created or edited>]` —
  and bump that stage's `updated:`.
- Summarize files touched and how to try the feature (user's language).

## Rules

- ONE item per run; the next feature is the next run.
- `app.js`, `appService.js`, `navigation.js` are editable but never deletable. The SDKs
  (`client/src/sdk/`, `server/src/sdk/`) may only be EXTENDED following their patterns —
  never modified or deleted.
- No new npm dependencies without asking the owner first.
- If the spec is missing a detail mid-build (a permission, a field, an icon), pause and
  ask — never invent spec. If the answer changes a stage file, update it (status returns
  to `draft` only for substantive changes the owner should re-approve).
