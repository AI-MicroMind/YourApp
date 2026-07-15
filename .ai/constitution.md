# YourApp by MicroMind — AI Constitution

> **This file guides AI coding assistants** (Cursor, Copilot, Gemini, etc.) to follow the application's standards, conventions, and SDK patterns when building features on this template.

---

## 🏗️ Architecture Overview

This is a **full-stack SAAS application** built on the YourApp by MicroMind platform:

| Layer | Technology | Location |
|-------|-----------|----------|
| **Frontend** | React 18 + Vite | `client/` |
| **Backend** | Node.js + Express | `server/` |
| **Database** | PostgreSQL + Prisma ORM | `server/prisma/` |
| **AI** | MicroMind Core AI Engine | `server/src/routes/ai.js` |
| **Storage** | AWS S3 (presigned URLs) | Server-side utility |
| **Auth** | JWT + bcrypt | `server/src/routes/auth.js` |

### Multi-Tenancy

All data models include `organizationId` for tenant isolation. **Always scope database queries by `organizationId`** from the authenticated user's JWT token.

---

## 🎨 Design System — Executive Gold V4

### MANDATORY: Use CSS Variables, Never Hardcode Colors

**CRITICAL RULE:** Never use hardcoded hex colors in JSX or CSS. Always use CSS variables.

```jsx
// ✅ CORRECT
style={{ background: 'var(--bg-page)', color: 'var(--text-primary)' }}

// ❌ WRONG — breaks light mode
style={{ background: '#0F0F0F', color: '#F2F3EC' }}
```

### CSS Variable Reference

**Two axes:** `data-theme` = **mode** (dark | light) and `data-palette` = **brand family**
(7 built-in palettes — **gold = Executive Gold is the default**). The base blocks below ARE
the gold palette: **Dark = Executive Gold** (the signature look), **Light = gold-on-ivory**
(deep gold + warm stone neutrals). One component renders correctly everywhere
because it references these vars — **never hardcode a brand color; use the ramp below.**

#### Backgrounds

| Variable | Dark (Gold) | Light (Gold) | Usage |
|----------|-------------|--------------|-------|
| `--bg-page` | `#0F0F0F` | `#FAF7F0` | Page/body background |
| `--bg-surface` | `#1C1C1C` | `#FFFFFF` | Section/container backgrounds |
| `--bg-card` | `#1C1C1C` | `#FFFFFF` | Card backgrounds |
| `--bg-input` | `#0F0F0F` | `#F5F0E6` | Input field backgrounds |
| `--bg-hover` | `#262626` | `#F5F0E6` | Hover states |

#### Text

| Variable | Dark (Gold) | Light (Gold) | Usage |
|----------|-------------|--------------|-------|
| `--text-primary` / `--text-main` | `#F2F3EC` | `#1C1917` | Primary text |
| `--text-secondary` | `#CCCCCC` | `#44403C` | Secondary text |
| `--text-muted` | `#888888` | `#7A7368` | Muted text |

#### Brand ramp (theme-scoped — use these, don't re-hardcode gold)

| Variable | Dark (Gold) | Light (Gold) | Usage |
|----------|-------------|--------------|-------|
| `--primary` / `--primary-color` | `#E0AA3E` | `#A16207` | Brand fills, links, focus |
| `--primary-light` | `#F5C451` | `#854D0E` | Gradient companion + solid-button hover |
| `--primary-bright` | `#FFD700` | `#CA8A04` | Brightest gradient stop |
| `--primary-disabled` | `#ccaa44` | `#C5A05C` | Loading/disabled brand |
| `--on-primary` | `#000000` | `#FFFFFF` | **Text/icon ON a `--primary` background** |
| `--primary-rgb` | `224,170,62` | `161,98,7` | Tints: `rgba(var(--primary-rgb), α)` |

#### Borders & Semantic

| Variable | Dark (Gold) | Light (Gold) |
|----------|-------------|--------------|
| `--border` / `--border-color` | `#333333` | `#E7E0D2` |
| `--success-color` | `#10B981` | `#16A34A` |
| `--warning-color` | `#F59E0B` | `#D97706` |
| `--danger-color` | `#EF4444` | `#DC2626` |
| `--info-color` | `#3B82F6` | `#2563EB` |
| `--accent-color` | `#2CA58D` | `#0F766E` (teal — gold is the primary) |

#### Shadows (light mode; `none` in dark — B2C palettes add soft shadows in both modes)

| Variable | Light Value (warm-tinted) |
|----------|---------------------------|
| `--shadow-sm` | `0 1px 2px rgba(28,25,23,0.05)` |
| `--shadow-md` | `0 4px 6px -1px rgba(28,25,23,0.07), 0 2px 4px -2px rgba(28,25,23,0.05)` |
| `--shadow-lg` | `0 10px 15px -3px rgba(28,25,23,0.08), 0 4px 6px -4px rgba(28,25,23,0.04)` |

#### Palette axis (`data-palette`)

The tables above are the **base blocks = the `gold` palette** (the default). The
`data-palette` attribute on `<html>` selects the brand family independently of dark/light.
7 palettes ship in `theme.css`: **gold** (default), **sapphire**, **graphite**, **teal**
(B2B) + **coral**, **violet**, **mint** (B2C — softer radii/shadows). The pre-1.3.0 teal
light theme is preserved verbatim as the `teal` palette's light variant.

- **Contract:** every palette defines the same **16 tokens** per mode — `--bg-page
  --bg-surface --bg-card --bg-input --bg-hover --bg-sidebar --primary --primary-light
  --primary-bright --primary-disabled --on-primary --primary-rgb --text-main --text-muted
  --border --accent-color` — as `[data-theme="dark|light"][data-palette="<id>"]` blocks
  placed **below** the base blocks (equal specificity; order decides). Status colors,
  typography, spacing stay mode-level in the base blocks.
- **Registry:** `client/src/config/themes.js` — set `DEFAULT_PALETTE` to change the app's
  default look; keep ids literal strings (the hygiene check regex-parses the file).
- **State owner:** `client/src/contexts/ThemeContext.jsx` — `useTheme()` returns
  `{ mode, palette, setMode, setPalette, toggleMode }`; persists to localStorage
  (`theme` + `palette` keys).
- **Add a palette:** copy a dark+light block pair in `theme.css`, register the id in
  `themes.js`, add name/desc keys to all 5 locales, run `npm run verify` (the hygiene
  step enforces the contract). Full recipe: [BRANDING.md](../BRANDING.md) Section 3.

### Where Variables Are Defined

- **Single source:** `client/src/sdk/styles/theme.css` — imported by `main.jsx` **before** `index.css` (`index.css` holds only global element styles that consume the tokens). **Do NOT define CSS variables anywhere else** — `npm run verify` (hygiene check) fails if theme tokens appear outside `theme.css`.
- Useful newer tokens: `--bg-sidebar`, `--danger-rgb`/`--warning-rgb`/`--success-rgb`/`--info-rgb` (for `rgba(var(--danger-rgb), α)` tints), `--accent-emerald`(+`-rgb`), `--accent-rose`(+`-rgb`), `--overlay`, `--shadow-drawer`, `--radius-sm/md/lg`, `--z-dropdown/modal/toast`, `--font-mono`.
- The `data-theme` attribute on `<html>` controls dark/light mode; `data-palette` selects the brand palette (both owned by `client/src/contexts/ThemeContext.jsx` — use `useTheme()`, don't set attributes by hand)

---

## 📦 V4 UI SDK — Component Library

Import from the SDK barrel file:

```jsx
import { MMCard, MMButton, MMTable, MMInput } from '../sdk';
```

### Available Components (the complete barrel — `client/src/sdk/index.js`)

| Component | Purpose | Import |
|-----------|---------|--------|
| `MMCard` | Container card with optional title/action header | `../sdk` |
| `MMButton` | Styled button with variants (gold, glass, danger, ghost) | `../sdk` |
| `MMBadge` | Status/label badges | `../sdk` |
| `MMSpinner` | Loading indicator (`sm`/`md`/`lg`, `label`, `fullPage`) | `../sdk` |
| `MMEmptyState` | "Nothing here yet" panel (`icon`, `title`, `subtitle`, `actionLabel`, `onAction`) | `../sdk` |
| `MMModal` | Overlay dialog (`isOpen`, `onClose`, `title`, `footer`, `size`, `closeOnBackdrop`; Escape closes) | `../sdk` |
| `MMToast` / `MMToastStack` | Notifications (success/error/warning/info) | `../sdk` |
| `MMTable` | Data table with sorting, pagination | `../sdk` |
| `MMSearch` | Search input with icon | `../sdk` |
| `MMSelect` | Styled dropdown select (`icon` component + `style` props) | `../sdk` |
| `MMFilterBar` | Multi-filter bar | `../sdk` |
| `MMPagination` | Page navigation controls | `../sdk` |
| `MMInput` | Styled text input | `../sdk` |
| `MMTextarea` | Multi-line text input | `../sdk` |
| `MMCheckbox` | Checkbox with label | `../sdk` |
| `MMSwitch` | Toggle switch | `../sdk` |
| `MMDrawer` | Slide-out drawer/panel | `../sdk` |
| `MMMap` | Leaflet map module | `../sdk` |
| `MMCalendarBoard` | Calendar/scheduler view | `../sdk` |
| `MMFileImport` | File upload with drag & drop | `../sdk` |

There is no `MMTabs`, `MMRadio`, `MMTooltip`, or `MMAlert` — do not import components that don't exist; compose from the list above.

For app-level toasts/confirms/prompts, use `useToast()` from `client/src/contexts/ToastContext.jsx` (`showToast`/`showConfirm`/`showPrompt`) — it renders the SDK `MMToastStack`/`MMModal` internally.

### Component CSS Convention

Each SDK component has a co-located CSS file (e.g., `MMCard.jsx` + `MMCard.css`). The CSS uses the CSS variables from the theme — **do not override these with inline hardcoded colors**.

**SDK components are translation-agnostic:** every user-visible string is a prop. Never hardcode English inside an SDK component — pages pass `t()` values.

---

## 📁 Project Structure & Conventions

```
client/src/
├── sdk/                    # V4 UI Component Library (DO NOT modify unless extending SDK)
│   ├── components/         # 16 core components (MMCard, MMButton, MMModal, MMToast, etc.)
│   ├── modules/            # 3 advanced modules (Map, Calendar, FileImport)
│   ├── styles/theme.css    # Theme CSS variables — the SINGLE source of tokens
│   ├── MMDrawer.jsx        # Drawer component
│   └── index.js            # Barrel export file (20 components)
├── components/             # App-specific components
│   ├── AppLayout.jsx       # Main shell (sidebar + content area)
│   ├── Sidebar.jsx         # Navigation sidebar (renders config/navigation.js)
│   ├── LanguageSwitcher.jsx
│   ├── ProtectedRoute.jsx
│   └── analytics/          # Dashboard-specific components (SmartChart, etc.)
├── config/
│   ├── navigation.js       # Sidebar nav config (core: true items are protected)
│   └── branding.js         # App identity + contacts (single source)
├── contexts/
│   └── ToastContext.jsx    # useToast() — renders SDK MMToastStack/MMModal
├── pages/                  # Route pages
│   ├── HomePage.jsx        # Dashboard home
│   ├── LoginScreen.jsx     # Authentication (+ Signup, InviteAccept,
│   │                       #   ForgotPassword, ResetPassword — all i18n'd, auth.*)
│   ├── CoPilotsPage.jsx    # AI chat interface
│   ├── DocumentsLibrary.jsx# S3 document browser
│   ├── DashboardsPage.jsx  # SQL analytics
│   ├── ReportBotPage.jsx   # AI report generation
│   ├── ReportsPage.jsx     # Reports list
│   └── SettingsPage.jsx    # User preferences
├── services/               # ALL API calls (shared axios instance)
│   ├── api.js              # Axios instance (baseURL, JWT interceptor)
│   ├── appService.js       # Your application's API methods
│   ├── authService.js, organizationService.js, dashboardService.js
│   ├── copilotService.js   # Co-Pilot propose/execute calls
│   └── aiService.js        # Report Bot / AI chat calls
├── locales/                # i18n translation files
│   ├── en.json             # English (default)
│   ├── ar.json             # Arabic (RTL)
│   ├── fr.json, de.json, sw.json
├── i18n.js                 # i18next configuration
├── App.jsx                 # React Router routes
├── main.jsx                # Entry point (imports sdk/styles/theme.css BEFORE index.css)
└── index.css               # Global element styles ONLY (no CSS variables here)
```

---

## 🛣️ Adding New Pages

Follow this exact pattern:

### 1. Create the Page Component

```jsx
// client/src/pages/MyNewPage.jsx
import React, { useEffect, useState } from 'react';
import { MMCard, MMButton, MMTable } from '../sdk';
import appService from '../services/appService';
import { useTranslation } from 'react-i18next';

const MyNewPage = () => {
    const { t } = useTranslation();
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch data on mount
    }, []);

    return (
        <div>
            <h1 style={{ 
                fontFamily: 'var(--heading-font)',
                color: 'var(--text-primary)',
                fontSize: '28px'
            }}>
                {t('myPage.title')}
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
                {t('myPage.subtitle')}
            </p>
            <MMCard>
                {/* Page content */}
            </MMCard>
        </div>
    );
};

export default MyNewPage;
```

### 2. Add Route in App.jsx

```jsx
import MyNewPage from './pages/MyNewPage';
// Inside the <Route element={<AppLayout />}> block:
<Route path="/my-page" element={<MyNewPage />} />
```

### 3. Add Sidebar Navigation

Navigation is **config-driven** — do NOT edit `Sidebar.jsx`. Add an item to a section in `client/src/config/navigation.js` with `core: false` (never remove `core: true` items):

```js
{ id: 'my-page', path: '/my-page', labelKey: 'nav.myPage', icon: SomeLucideIcon, core: false }
```

### 4. Add Translations

Add keys to ALL locale files (`en.json`, `ar.json`, `fr.json`, `de.json`, `sw.json`).

### 5. Add Backend Route

Add your API endpoint in `server/src/routes/app.js` (mounted at `/api/app`) using the shared Prisma client and the Backend SDK response helpers:

```js
const { success } = require('../sdk');
const { getPrisma } = require('../sdk/database/client');
const prisma = getPrisma(); // ONE PrismaClient — never `new PrismaClient()`

router.get('/my-data', async (req, res, next) => {
    try {
        const data = await prisma.myModel.findMany({
            where: { organizationId: req.user.organizationId }
        });
        return success(res, data);
    } catch (error) {
        next(error);
    }
});
```

### 6. Add Service Method

Add the API call in `client/src/services/appService.js`:

```js
const getMyData = async (params) => {
    const response = await api.get('/app/my-data', { params });
    return response.data;
};
```

### 7. Verify

Run `npm run verify` — all six checks (preflight, template integrity, i18n, `.env.example` completeness, hygiene, docs sync) must pass.

---

## 🔐 Authentication Pattern

### Frontend

- JWT token stored in `localStorage` under key `token`
- Axios interceptor in `services/api.js` auto-attaches `Authorization: Bearer <token>` header
- 401 responses trigger auto-logout and redirect to `/login`
- User object stored in `localStorage` under key `user`

### Backend

- All protected routes use the **SDK `authenticateJWT`** middleware (`const { authenticateJWT } = require('../sdk')`) — the ONE auth middleware. Do not write inline `authCheck`/`requireAuth` variants. Add `tenantContext` where org context is needed.
- JWT payload contains: `id`, `email`, `role`, `displayName`, `organizationId` (the org claim prefers `user.currentOrganizationId`)
- `JWT_SECRET` must be set and ≥ 32 chars — the server refuses to boot otherwise
- Auth endpoints (login/register/forgot/reset/accept-invite) are rate-limited: 5 attempts / 15 min / IP
- Password policy (register, change-password, accept-invite, reset-password, admin member-reset): min 8 chars with uppercase + lowercase + number — SDK `validators/auth.js` `validatePassword`
- User roles: `ADMIN`, `MANAGER`, `USER`, `VIEWER`
- Organization roles: `OWNER`, `ADMIN`, `MEMBER`, `VIEWER`
- SDK `errorHandler` + `notFoundHandler` are mounted in `index.js`; error bodies are `{ success: false, error: "<short label>", message, timestamp }` — don't invent custom error shapes

---

## 🤖 AI Integration — MicroMind Core

### How It Works

The backend proxies AI requests to MicroMind Core:

```
Frontend → POST /api/v1/ai/chat/:chatflowId → Backend proxy → https://dev.aimicromind.com/api/v1/prediction/:chatflowId
```

**All `/api/v1/ai` routes require authentication** (SDK `authenticateJWT`), and AI + Co-Pilot routes are rate-limited to 100 req/min/IP — they spend upstream AI credits. Frontend AI calls go through `client/src/services/aiService.js` and `copilotService.js` (shared axios instance) — never raw `fetch`.

### Configuration (server/.env)

```env
AI_API_URL="https://dev.aimicromind.com"
AI_API_KEY="your-api-key"
AI_CHATFLOW_ID="your-default-chatflow-id"
```

### Adding a New AI Agent

1. Create a new AI Agent in MicroMind Core
2. Get the AI Agent ID
3. Use the Co-Pilots page — it already supports multiple agents via the AI Agent ID parameter
4. Or create a new page that calls `appService` with the specific AI Agent ID

### Co-Pilot framework (propose → confirm → execute)

The **My Co-Pilots** page ([client/src/pages/CoPilotChat.jsx](../client/src/pages/CoPilotChat.jsx)) is an action-capable agent backed by two endpoints:

```
POST /api/v1/copilot/propose   → agent narrative + (optional) proposed_actions
POST /api/v1/copilot/execute   → runs a manager-confirmed action via the bridge
```

- **MicroMind Core connection:** `server/src/config/micromind.js` (role→chatflow registry, timeout, env reconciliation) + `server/src/services/micromindService.js` (`callChatflow`, `fetchImage`). Env: prefer `MICROMIND_BASE_URL` / `MICROMIND_BEARER_TOKEN` / `MICROMIND_CHATFLOW_COPILOT`; the existing `AI_API_URL` / `AI_API_KEY` / `AI_CHATFLOW_ID` are used as fallbacks. The base URL auto-appends `/api/v1/prediction` when missing.
- **Actions are opt-in.** The intent registry (`server/src/services/copilotIntentRegistry.js`) ships **empty**, so out of the box the Co-Pilot is a pure chat assistant. Register an intent (schema + references + `handler`) to add a confirmable action; the generic `copilotBridge.js` validates, resolves references (`REF_RESOLVERS` ships `user` + `organization`), and runs the handler. Reuse existing controllers via the exported `invokeController` shim — never reimplement business logic.
- **Reference:** a full working example (credit-control CREATE_TASK / UPDATE_TASK_DATE / ADD_MANAGER_NOTE) lives in `server/src/examples/copilot/` (not wired).
- **i18n:** Co-Pilot strings live under the `copilot.*` namespace in all 5 locales.

### Report Bot (multi-agent chat)

The **Report Bot** page ([client/src/pages/ReportBotChat.jsx](../client/src/pages/ReportBotChat.jsx)) is a scoped, multi-agent report assistant:

- **Endpoint:** `POST /api/v1/ai/chat/e2b` with `{ question, scope, mode }` → `server/src/controllers/aiController.js` resolves `scope` to a chatflow role via `config.resolveScope` (unknown scope → `default` chatflow), calls MicroMind, rehydrates UUIDs, and rewrites image-artifact URLs to `GET /api/v1/ai/image/:filename`.
- **Scopes/agents:** ships one generic `general` scope. Add agents by extending `SCOPE_OPTIONS` (frontend) + `scopeMap`/`chatflows` (config/micromind.js) + the `reportBot.prompts.*` keys in all 5 locales. Reference: `server/src/examples/reportbot/`.
- **Features:** Reports/Conversation modes (the frontend amends the question per mode), per-scope prompt chips, GFM tables, **Excel export** (`client/src/utils/exportMarkdownToExcel.js`, uses `xlsx`), and `localStorage` sessions.
- **i18n:** chrome under `aiChat.*`, scopes/prompts under `reportBot.*` (all 5 locales).

### Dashboards (AI builder)

The **Dashboards** page is an AI dashboard builder. A dashboard holds **Cards**; each card is generated from a natural-language question.

- **Flow:** `POST /api/dashboards/:id/cards` → `micromind.callChatflow({ role: dashboard.scope })` returns SQL, stored as a Card. `POST /api/dashboards/:id/render` executes each card's SQL and returns rows for `SmartChart` (recharts: bar/area/line/pie/table + CSV/PNG export).
- **SQL safety:** render is **read-only** — every query passes the SDK `validateSQLQuery` (SELECT-only; blocks DDL/DML/multi-statement) before `$queryRawUnsafe`. Scope-specific chatflows must scope their SQL by `organizationId`.
- **Multi-tenant:** `Dashboard` + `Card` are `organizationId`-scoped; every query filters by it (ownership via `userId`, `isPublic` for org-shared reads).
- **Scopes:** ships one generic `default` scope. Add dashboard agents via `scopeMap`/`chatflows` (config/micromind.js) + `SCOPE_OPTIONS` (DashboardForm.jsx). Reference: `server/src/examples/dashboards/`.
- **Schema:** the `Dashboard`/`Card` models require a Prisma migration (`npx prisma migrate dev`).

### Reports Explorer (pure-DB, no AI)

The **Reports Explorer** is a config-driven report runner — **no MicroMind/AI** (reports are plain DB queries).

- **Two halves, synced by `id`:** client report *definitions* live in `availableReports` (`client/src/components/ReportsExplorer.jsx`); server *handlers* live in `server/src/reports/registry.js` (`REPORT_REGISTRY[id].handler({ params, organizationId }) → { data, details?, columns? }`), run via `GET /api/app/reports/:reportId`.
- **Tenant-scoped:** every handler must filter by `organizationId`. Ships one generic example (`documents_by_type`).
- **Features:** summary/detail toggle, **BOM CSV export** (Excel-safe), locale-aware dates, and **run history** in `localStorage` (no DB). Reference: `server/src/examples/reports/`.

### Settings & User Management (self-service security + admin lifecycle, no AI)

The **Settings page** (`client/src/pages/SettingsPage.jsx`) is generic and multi-tenant.

- **Self-service security** lives in `server/src/routes/auth.js`: `PUT /profile`, `PUT /change-password`, `POST /profile-picture` (S3 via the SDK `fileService` + `multer`/`sharp`), and TOTP 2FA `POST /enable-2fa` → `verify-2fa` → `disable-2fa` (`speakeasy`/`qrcode`), with a 2FA challenge in `POST /login`. The client contract is in `client/src/services/authService.js`.
- **Admin user lifecycle** lives in `server/src/routes/organization.js` (OWNER/ADMIN only): `POST /members` (create), `PUT /members/:id` (edit), `POST /members/:id/reset-password`, `PUT /members/:id/status`, `PUT /members/:id/toggle-2fa`. **Every action re-verifies the target is an `OrganizationMember` of `req.user.organizationId`** — that check is the tenant-isolation boundary; never act on a raw user id from the client without it.
- New `User` fields: `phone`, `region`, `profilePictureUrl`, `twoFactorSecret`, `twoFactorEnabled`, `lastLoginAt`. Reference: `server/src/examples/settings/`.

---

## 📁 S3 Document Storage

### Pattern

Documents use AWS S3 with presigned URLs for secure access:

1. **Upload:** Frontend sends file to backend → backend uploads to S3 using AWS SDK → stores `s3Path` in database
2. **Download:** Backend generates presigned URL from `s3Path` → returns temporary URL to frontend
3. **Display:** Frontend uses presigned URL directly in `<img>`, `<video>`, or download links

### Configuration

```env
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
AWS_REGION="eu-west-1"
AWS_S3_BUCKET="your-bucket-name"
```

---

## 🌍 Internationalization (i18n)

### Usage in Components

```jsx
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
    const { t } = useTranslation();
    return <h1>{t('myPage.title')}</h1>;
};
```

### Adding New Keys

Add to ALL 5 locale files simultaneously — never add a key to only one file.

### RTL Support

Arabic (`ar`) is RTL. The app auto-detects and applies `dir="rtl"` and adjusts layouts using `marginInlineStart` instead of `marginLeft`.

---

## 🗄️ Database — Prisma ORM

### Schema Location

`server/prisma/schema.prisma`

### Adding a New Model

1. Define the model in `schema.prisma`
2. Always include `organizationId` for multi-tenancy
3. Run migration: `npx prisma migrate dev --name add_my_model` (a committed baseline migration `000000000000_init` already exists — new migrations stack on top of it)
4. Generate client: `npx prisma generate`
5. Use in routes via the shared client: `const { getPrisma } = require('../sdk/database/client'); const prisma = getPrisma();` — **never** `new PrismaClient()`

### Existing Models

| Model | Table | Purpose |
|-------|-------|---------|
| `Organization` | `organizations` | Tenant container |
| `OrganizationMember` | `organization_members` | User-org membership |
| `Subscription` | `subscriptions` | Plan/billing (FREE, STARTER, PRO, ENTERPRISE — defined in `server/src/config/planConfig.js`) |
| `Invitation` | `invitations` | Org invite tokens |
| `User` | `users` | Authentication & profiles |
| `Session` | `sessions` | JWT session tracking |
| `PasswordResetToken` | `password_reset_tokens` | Forgot-password flow tokens |
| `Dashboard` | `dashboards` | SQL analytics configs |
| `Card` | `cards` | Dashboard cards (AI-generated SQL) |
| `Report` | `reports` | AI-generated reports |
| `Document` | `documents` | File management (S3) |
| `ChatHistory` | `chat_history` | AI conversation logs |

---

## ⚠️ Critical Rules

1. **Always use CSS variables** — never hardcode colors. Tokens live ONLY in `client/src/sdk/styles/theme.css` (all 7 palettes included); the app supports dark/light mode via `data-theme` and brand palettes via `data-palette`
2. **Always use `useTranslation()`** — never hardcode user-visible text strings
3. **Always scope by `organizationId`** — multi-tenant data isolation is mandatory
4. **Always use SDK components** — import from `../sdk` instead of creating custom UI primitives
5. **Always add translations to ALL 5 locales** — `en.json`, `ar.json`, `fr.json`, `de.json`, `sw.json`
6. **Never modify SDK files** unless you are extending the SDK with a new component that follows the existing patterns
7. **Use the services layer** (`client/src/services/` — `appService.js` for your app's endpoints) for all API calls — don't create inline `fetch` or `axios` calls
8. **Backend routes in `app.js` are stubs** — replace with real Prisma queries when implementing features (via `getPrisma()`, never `new PrismaClient()`)
9. **Use `var(--heading-font)` for headings** and `var(--font-family)` for body text
10. **Test in both dark AND light modes** after any visual changes (and ideally spot-check a second palette via Settings → Appearance)
11. **Run `npm run verify` after structural changes** (it includes the i18n check `node scripts/check-i18n.js`) — all six checks must pass
12. **Match Executive Gold design standards** (the default palette) — for UI polish, reference existing base template pages (Login, Home, Settings, Co-Pilots) as the visual "gold standard"
13. **App identity & contacts live in `client/src/config/branding.js`** — never hardcode contact info elsewhere (the hygiene check fails the build)
