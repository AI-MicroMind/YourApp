# 🤖 AI Agents Guide - YourApp by MicroMind

**Complete documentation index and quick-start guide for AI coding agents working with this template.**

---

## 📋 Quick Reference

This template is a **production-ready multi-tenant SAAS platform** with authentication, analytics, AI services, team collaboration, and subscription management. It is distributed as a **folder copy** (no git repository) — a new app starts with `node scripts/init-app.js --name "My App"` followed by `npm run setup`.

---

## 🚦 Before You Build — Read the Rules, Then Verify

This template ships **per-IDE rule files** so your assistant picks up the standards
automatically. They all summarize `.ai/constitution.md`:

| IDE / Agent | File it auto-loads |
|-------------|--------------------|
| Claude Code | `CLAUDE.md` |
| Google Antigravity / Gemini | `GEMINI.md`, `AGENTS.md` |
| Cursor | `.cursor/rules/yourapp.mdc` |
| Any agent | `AGENTS.md` + `.ai/constitution.md` |

**Protected assets** (the SDKs, the core nav sections — My Co-Pilots, Documents,
Dashboards, Report Bot, Reports Explorer, Documentation, Campus — and core pages) are
listed in [`TEMPLATE.lock.md`](TEMPLATE.lock.md) and [`template.manifest.json`](template.manifest.json).
**Never delete them.**

**After any build or structural change, run the integrity gate:**

```bash
npm run verify
```

Six checks run in order: preflight (syntax + SDK load) → template integrity (incl.
manifest↔package version sync) → i18n completeness → `.env.example` completeness
(every `process.env`/`import.meta.env` var documented) → hygiene (no internal files,
no contacts outside `branding.js`, no theme tokens outside `theme.css`, no hex colors
in JSX) → docs sync check. A non-zero exit means something protected was removed or a
convention was broken — fix it before continuing.

---

## 📚 Complete Documentation Index

### 1. **README.md** - Start Here! ⭐

**Purpose:** Project overview, quick start, features summary  
**Location:** `/README.md`  
**Size:** ~350 lines

**Key Sections:**

- ✨ Features overview (8 major features)
- 🚀 Quick start (6 steps: copy folder → init-app → setup → .env → db:setup → dev)
- 📁 Project structure
- 🗄️ Database schema summary
- 🎨 V4 SDK component library (20 components)
- 🌐 Multi-language support (5 languages)
- 🔑 Default credentials (admin@acme.com / user@acme.com / jane@example.com)
- 🛠️ Available npm scripts

**Read this first to understand what the template includes!**

---

### 2. **SETUP.md** - Detailed Installation Guide

**Purpose:** Step-by-step setup with troubleshooting  
**Location:** `/SETUP.md`  
**Size:** ~450 lines

**Key Sections:**

- 📋 Prerequisites (Node.js 18.18+, PostgreSQL, etc.)
- 🚀 8-step setup process
  - Copy the template folder + `init-app.js`
  - Install dependencies (`npm run setup`)
  - PostgreSQL setup (local & Docker)
  - Environment configuration (incl. mandatory 32+ char JWT_SECRET)
  - Database initialization (`npm run db:setup` — migrate deploy + seed)
  - Verify schema
  - Start dev servers (`npm run dev`)
  - Access application
- ✅ Verification checklist
- 🔧 Troubleshooting (6 common issues)
- 📚 Useful commands (dev & database)

**Use this when setting up the template for development!**

---

### 3. **BRANDING.md** - Customization Guide ⭐

**Purpose:** How to rebrand/customize the template  
**Location:** `/BRANDING.md`  
**Size:** ~500 lines

**Key Sections:**

1. **The Branding Config** (`client/src/config/branding.js` — identity + contacts, single source)
2. **Changing Logos** (via `branding.logoPath`)
3. **Updating Color Scheme** (`client/src/sdk/styles/theme.css` — token single source; 7 built-in palettes: gold default, sapphire, graphite, teal, coral, violet, mint)
4. **Customizing Typography** (Google Fonts + font tokens)
5. **Application Name & Metadata**
6. **Favicon & Browser Tab**
7. **Quick Checklist**

**Built-in Palettes Documented:**

- 💼 B2B: Executive Gold (default), Corporate Sapphire, Graphite, Operatives Teal
- 🛍️ B2C: Coral Sunset, Violet Pop, Mint Fresh (softer radii + shadows)

**Use this when customizing the template for a new client/project!**

---

### 4. **DEPLOYMENT.md** - Production Deployment

**Purpose:** Deploy to production (multiple hosting options)  
**Location:** `/DEPLOYMENT.md`  
**Size:** ~550 lines

**Key Sections:**

- 📋 Production checklist
- 🌐 **4 Deployment Options:**
  1. **Vercel + Railway** (recommended for quick start)
  2. **AWS** (full stack - EC2, RDS, S3, CloudFront)
  3. **Digital Ocean** (App Platform)
  4. **Self-Hosted VPS** (maximum control)
- 🔒 Security best practices
- 📊 Monitoring setup
- 🔄 CI/CD pipeline (GitHub Actions)
- 💾 Backup strategy
- 📈 Scaling considerations
- ✅ Post-deployment checklist

**Use this when deploying to production!**

---

### 5. **SAAS.md** - Multi-Tenant SAAS Guide ⭐⭐⭐

**Purpose:** Comprehensive multi-tenancy architecture & implementation  
**Location:** `/SAAS.md`  
**Size:** ~900 lines

**THIS IS THE MOST IMPORTANT DOCUMENT FOR UNDERSTANDING THE SAAS ARCHITECTURE!**

**Key Sections:**

1. **Multi-Tenancy Architecture** - How it works
2. **Database Schema** - All 10 models explained
3. **Data Isolation** - Automatic tenant scoping
4. **Subscription Plans** - 4 tiers (FREE, STARTER, PRO, ENTERPRISE)
5. **Usage Quotas** - 6 resource types with limits
6. **Tenant Onboarding** - Organization creation flow
7. **Team Management** - Roles & permissions (OWNER, ADMIN, MEMBER, VIEWER)
8. **Billing Integration** - Stripe-ready architecture
9. **Testing Multi-Tenancy** - Manual & automated tests
10. **Best Practices** - Do's & Don'ts
11. **Customization Examples** - Add quotas, roles, etc.
12. **Troubleshooting** - Common issues & fixes

**Critical Concepts:**

- Every tenant-scoped model has `organizationId`
- Middleware automatically scopes queries
- Quota enforcement via middleware
- 4 organizational roles with hierarchy

**Use this when:**

- Building multi-tenant features
- Understanding data isolation
- Implementing subscription logic
- Managing team permissions
- Troubleshooting tenant issues

---

### 6. **V4_SDK_REFERENCE.md** - Frontend Component Guide ⭐⭐

**Purpose:** Complete reference for V4 SDK components  
**Location:** `/V4_SDK_REFERENCE.md`  
**Size:** ~600 lines

**THIS IS THE MOST IMPORTANT DOCUMENT FOR BUILDING THE FRONTEND!**

**Key Sections:**

1. **Component Props** - All props for each component
2. **Usage Examples** - Real code examples for each component
3. **Executive Gold Theme** - Color palette & theme variables
4. **Common UI Patterns** - Form, list, settings patterns
5. **Internationalization** - Using i18n with SDK
6. **Best Practices** - Do's & Don'ts with code
7. **Responsive Design** - Mobile-friendly patterns
8. **Customization** - Override component styles
9. **Troubleshooting** - Common issues & fixes
10. **Import Reference** - All components listed

**Covers All 20 Components:**

- Core: MMCard, MMButton, MMBadge, MMSpinner, MMEmptyState
- Overlays & Feedback: MMModal, MMToast (+ MMToastStack)
- Data & Inputs: MMTable, MMSearch, MMSelect, MMFilterBar, MMPagination
- Form Inputs: MMInput, MMTextarea, MMCheckbox, MMSwitch
- Modules & Layout: MMMap, MMCalendarBoard, MMFileImport, MMDrawer

**Use this when:**

- Building new pages/components
- Understanding component props
- Learning the Executive Gold theme
- Implementing forms, lists, tables
- Troubleshooting UI issues
- Customizing SDK components

---

### 7. **The Blueprint** - The App's Spec (`.ai/blueprint/`) ⭐⭐⭐

**Purpose:** Staged, machine-readable definition of the app being built — the source agents build FROM  
**Location:** `/.ai/blueprint/` (start at its `README.md`)  
**Size:** 10 files (method README + 9 stages)

**The stages:** 00 ideation & evidence → 01 customer profile → 02 trigger moments →
03 goal → 04 objectives → 05 business functions → 06 configuration → 07 ERD → 08 UX.
Stage 00 is divergent and evidence-gated — it licenses stage 01 and is never a build input.

**Key Concepts:**

- Frontmatter lifecycle per stage: `empty → draft → approved` — only `approved` stages are build inputs
- Every stage file embeds its own "Agent instructions" block (self-guiding for ANY coding agent)
- Interview the owner in their language; write stage content in English
- `built:` ledgers (stages 05/08) + "Applied migrations" (stage 07) record build progress
- Claude Code ships companion skills: `blueprint`, `blueprint-interview`, `blueprint-erd`, `blueprint-build`

**Use this when:**

- Starting work on a fresh copy of the template ("what should I build?")
- The owner wants to define or evolve their app spec
- Generating the data model, endpoints, or pages — build from `approved` stages, never guess

---

## 🏗️ Architecture Overview

### Tech Stack

**Frontend:**

- React 18
- Vite 5 (build tool)
- CSS variables + vanilla CSS (Executive Gold theme; Tailwind available for base utilities only)
- i18next (internationalization)
- Lucide React (icons)

**Backend:**

- Node.js + Express (helmet, env-driven CORS, rate limiting)
- Prisma ORM (shared client via `getPrisma()`)
- PostgreSQL 14+
- JWT authentication (SDK `authenticateJWT`; mandatory 32+ char `JWT_SECRET`)
- bcrypt (password hashing)

**AI Services:**

- MicroMind Core integration (authenticated `/api/v1/ai` proxy)
- AI Co-Pilot system (propose → confirm → execute)
- Report generation bot
- recharts for dashboard visualizations (SmartChart)

---

## 📁 Project Structure

```
YourApp-by-MicroMind/
├── client/                     # React Frontend
│   ├── public/
│   │   ├── assets/            # Logos, favicons
│   │   └── docs/              # In-app docs hub (synced from root via sync-docs)
│   ├── src/
│   │   ├── sdk/               # V4 SDK (20 components)
│   │   │   ├── components/    # MMButton, MMCard, MMModal, MMToast, etc.
│   │   │   ├── modules/       # MMMap, MMCalendarBoard, MMFileImport
│   │   │   └── styles/        # theme.css — token single source
│   │   ├── components/        # App components
│   │   │   ├── AppLayout.jsx
│   │   │   ├── LanguageSwitcher.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ReportsExplorer.jsx
│   │   │   ├── Sidebar.jsx    # renders config/navigation.js
│   │   │   └── analytics/     # SmartChart, DashboardForm, DashboardCard
│   │   ├── pages/             # Pages (Home, Co-Pilots, Documents, Dashboards,
│   │   │                      #  Report Bot, Reports, Settings, Campus, Docs,
│   │   │                      #  + 5 auth pages: Login, Signup, InviteAccept,
│   │   │                      #    ForgotPassword, ResetPassword)
│   │   ├── config/            # App config
│   │   │   ├── navigation.js   # Sidebar nav (core sections — do not remove)
│   │   │   └── branding.js     # Identity + contacts (single source)
│   │   ├── contexts/
│   │   │   └── ToastContext.jsx # useToast() — renders SDK MMToastStack/MMModal
│   │   ├── services/          # API services (shared axios instance)
│   │   │   ├── api.js, appService.js, authService.js,
│   │   │   ├── organizationService.js, dashboardService.js,
│   │   │   └── copilotService.js, aiService.js   # ← new in 1.2.0
│   │   ├── locales/           # Translations (5 languages)
│   │   │   ├── en.json        # English
│   │   │   ├── ar.json        # Arabic (RTL)
│   │   │   ├── fr.json        # French
│   │   │   ├── de.json        # German
│   │   │   └── sw.json        # Swahili
│   │   ├── App.jsx            # Routes + lazy loading
│   │   ├── main.jsx           # Entry (imports sdk/styles/theme.css BEFORE index.css)
│   │   ├── index.css          # Global element styles only (no tokens)
│   │   └── i18n.js            # i18n config
│   ├── index.html
│   ├── vite.config.js         # Vite config
│   └── package.json
│
├── server/                    # Node.js Backend
│   ├── src/
│   │   ├── index.js           # Express server (helmet, CORS, limits, error handlers)
│   │   ├── config/
│   │   │   ├── planConfig.js  # ← Plan definitions (single source)!
│   │   │   └── micromind.js   # AI chatflow registry
│   │   ├── middleware/        # tenantContext.js, quotaCheck.js
│   │   ├── services/          # emailService.js (active transport), micromindService.js…
│   │   ├── sdk/               # Backend SDK (responses, middleware, services, getPrisma)
│   │   └── utils/
│   │       └── subscriptionPlans.js  # Quota engine — derives from planConfig.js
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema (12 models)
│   │   ├── migrations/        # 000000000000_init baseline + yours
│   │   └── seed.js            # Demo data (2 organizations, re-run-safe)
│   ├── .env                   # Environment variables (dev)
│   ├── .env.example           # Template (kept complete by verify)
│   └── package.json
│
├── scripts/                   # init-app, dev, verify suite, sync-docs, release-check
├── README.md                  # ⭐ Project overview
├── BRANDING.md                # ⭐ Customization guide
├── SETUP.md                   # ⭐ Installation guide
├── DEPLOYMENT.md              # ⭐ Production deployment
├── SAAS.md                    # ⭐⭐⭐ Multi-tenancy guide
└── template.manifest.json     # Protected assets (enforced by verify)
```

---

## 🗄️ Database Schema Summary

**12 Models | 5 Enums** — all created by the committed baseline migration (`server/prisma/migrations/000000000000_init/`)

### Multi-Tenant SAAS Models

1. **Organization** - Primary tenant entity
   - `id`, `name`, `slug` (URL-safe), `logo`, `settings`
   - Relations: members, subscription, dashboards, reports, documents

2. **OrganizationMember** - User-to-organization mapping
   - `organizationId`, `userId`, `role` (OrgRole enum)
   - Unique constraint: one membership per user per org

3. **Subscription** - Subscription management
   - `organizationId`, `plan` (enum), `status` (enum)
   - `currentPeriodStart`, `currentPeriodEnd`
   - Stripe fields: `stripeCustomerId`, `stripeSubscriptionId`

4. **Invitation** - Team invitations
   - `organizationId`, `email`, `role`, `token`, `expiresAt`

### Core Models

1. **User** - User accounts
   - `email`, `passwordHash`, `displayName`, `role` (UserRole)
   - `currentOrganizationId` (current active org)
   - Relations: sessions, memberships, dashboards, reports

2. **Session** - JWT sessions
   - `userId`, `token`, `expiresAt`

3. **PasswordResetToken** - Forgot-password flow
   - `userId`, `token`, `expiresAt` (single-use, 1-hour expiry)

4. **Dashboard** - SQL analytics dashboards
   - `organizationId` 🔒, `userId`, `title`, `scope`, `isPublic`

5. **Card** - Dashboard cards (AI-generated SQL)
   - `dashboardId`, `organizationId` 🔒 (denormalized), `question`, `query`, `chartType`, layout

6. **Report** - Generated reports
   - `organizationId` 🔒, `userId`, `title`, `content`, `s3Path`

7. **Document** - Document management
   - `organizationId` 🔒, `title`, `fileType`, `s3Path`, `tags`

8. **ChatHistory** - AI chat logs
    - `organizationId` 🔒, `userId`, `agentType`, `message`, `response`

**🔒 = Tenant-scoped** (automatic data isolation)

### Enums

1. **UserRole:** `ADMIN` | `MANAGER` | `USER` | `VIEWER`
2. **OrgRole:** `OWNER` | `ADMIN` | `MEMBER` | `VIEWER`
3. **SubscriptionPlan:** `FREE` | `STARTER` | `PRO` | `ENTERPRISE`
4. **SubscriptionStatus:** `ACTIVE` | `PAST_DUE` | `CANCELED` | `TRIALING`
5. **DocumentType:** `PDF` | `IMAGE` | `VIDEO` | `AUDIO` | `SPREADSHEET` | `DOCUMENT` | `OTHER`

**See [SAAS.md](./SAAS.md) for complete schema details!**

---

## 💡 Quick Start for AI Agents

### When Starting a New Feature

1. **Read [README.md](./README.md)** - Understand what exists
2. **Read [SAAS.md](./SAAS.md)** - Understand multi-tenancy
3. **Check if multi-tenant:**
   - Yes → Add `organizationId` to your model
   - Yes → Use `tenantContext` middleware
   - Yes → Filter all queries by `organizationId`
4. **Check if quota-limited:**
   - Yes → Add quota to `subscriptionPlans.js`
   - Yes → Use `checkResourceQuota()` middleware
5. **Update documentation** when done

### When Customizing Branding

1. **Read [BRANDING.md](./BRANDING.md)**
2. **Follow the 10-step checklist**
3. **Use provided color scheme examples**

### When Deploying

1. **Read [DEPLOYMENT.md](./DEPLOYMENT.md)**
2. **Choose deployment option** (Vercel, AWS, DO, VPS)
3. **Follow security checklist**
4. **Set up monitoring**

### When Troubleshooting

1. **Check [SETUP.md](./SETUP.md)** - 6 common issues
2. **Check [SAAS.md](./SAAS.md)** - Multi-tenancy issues
3. **Verify environment variables**
4. **Check database connection**

---

## 🎨 V4 SDK Component Library

**20 Premium Components** exported from the barrel `client/src/sdk/index.js`

> 📘 **For complete component reference with props, examples, and patterns:**  
> **See [V4_SDK_REFERENCE.md](./V4_SDK_REFERENCE.md)!**

### Quick Component Overview

#### Form Components (6)

- **MMButton** - Interactive buttons with 4 variants (gold, glass, danger, ghost), loading states, icons
- **MMInput** - Text inputs with validation, error display, leading icons
- **MMSelect** - Custom dropdown (`icon` + `style` props new in 1.2.0)
- **MMTextarea** - Multi-line text input with error handling
- **MMCheckbox** - Checkbox with labels
- **MMSwitch** - Toggle switches for boolean values

#### Feedback & Overlays (4 — new in 1.2.0)

- **MMSpinner** - Loading indicator (sm/md/lg, label, fullPage)
- **MMModal** - Overlay dialog (isOpen/onClose/title/footer/size, Escape handling)
- **MMToast / MMToastStack** - Notifications (success/error/warning/info) — app-level `useToast()` in `ToastContext.jsx` renders these
- **MMEmptyState** - "Nothing here yet" panel with optional CTA

#### Display Components (5)

- **MMCard** - Container cards with glassmorphism effect
- **MMBadge** - Status indicators (success, warning, error, info, gold, outline)
- **MMTable** - High-density data tables
- **MMPagination** - Pagination controls with page info
- **MMSearch** - Search input with icons

#### Layout, Filters & Modules (5)

- **MMFilterBar** - Aligns search (left) with filters/actions (right)
- **MMDrawer** - Slide-out detail panel (RTL-aware)
- **MMMap** - Leaflet map module
- **MMCalendarBoard** - Drag-and-drop Kanban/calendar board
- **MMFileImport** - File upload wizard

> **Do not import phantom components** — there is no `MMTabs`, `MMRadio`, `MMTooltip`, or `MMAlert` (they're on the roadmap in `client/src/sdk/README.md`). SDK components are **translation-agnostic**: every user-visible string is a prop; pass `t()` values.

### Quick Start Example

```jsx
import { MMCard, MMButton, MMInput, MMBadge } from './sdk/components';
import { Save } from 'lucide-react';

function QuickExample() {
  return (
    <MMCard title="Create Dashboard" subtitle="Fill in the details">
      <MMInput
        label="Dashboard Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      
      <MMBadge variant="success">Active</MMBadge>
      
      <MMButton variant="gold" icon={<Save size={16} />}>
        Save Dashboard
      </MMButton>
    </MMCard>
  );
}
```

### Theme & Styling

**Executive Gold Theme (default palette)**

- Primary Color: `#E0AA3E` (Executive Gold; light mode uses `#A16207` deep gold on ivory)
- Dark Background: `#0F0F0F` (Deep Night); light background: `#FAF7F0` (warm ivory)
- Surface: `#1C1C1C` with glassmorphism
- Two axes on `<html>`: `data-theme` = mode (`dark`/`light`) × `data-palette` = brand family — 7 built-in palettes (gold default, sapphire, graphite, teal, coral, violet, mint; the old teal light theme lives on as the `teal` palette). Apps switch via `useTheme()` from `client/src/contexts/ThemeContext.jsx`

**Theme Variables in:** `client/src/sdk/styles/theme.css` — the **single source** (imported by `main.jsx` before `index.css`; defining tokens elsewhere fails `npm run verify`)

```css
/* Use theme variables in your custom CSS */
.my-component {
  color: var(--text-primary);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}
```

### Component Best Practices for AI Agents

**✅ Always:**

1. Use SDK components instead of native HTML elements
2. Import from `./sdk/components/ComponentName`
3. Use theme variables (`var(--text-primary)`) for colors
4. Include Lucide icons for better UX
5. Add i18n keys for multi-language support

**❌ Never:**

1. Style components with hardcoded colors
2. Create custom buttons/inputs when SDK has them
3. Mix with other UI libraries
4. Ignore loading/error states

**📘 For detailed props, patterns, and examples:**  
**→ [V4_SDK_REFERENCE.md](./V4_SDK_REFERENCE.md)**

---

## 🌐 Multi-Language Support

**5 Languages Supported:**

- 🇬🇧 English (`en.json`)
- 🇸🇦 Arabic (`ar.json`) - RTL layout
- 🇫🇷 French (`fr.json`)
- 🇩🇪 German (`de.json`)
- 🇰🇪 Swahili (`sw.json`)

**Adding a new language:**

1. Create `client/src/locales/{code}.json`
2. Copy structure from `en.json`
3. Translate all keys
4. Add to `i18n.js` resources
5. Test with `<LanguageSwitcher />`

---

## 🔐 Authentication & Authorization

### User Roles (Application-Level)

- `ADMIN` - System administrator
- `MANAGER` - Manager access
- `USER` - Regular user
- `VIEWER` - Read-only

### Organization Roles (Tenant-Level)

- `OWNER` - Full control, billing, delete org
- `ADMIN` - Admin access, invite members
- `MEMBER` - Regular member
- `VIEWER` - Read-only access

**Role Hierarchy:**  
`OWNER > ADMIN > MEMBER > VIEWER`

**Middleware:** `requireOrgRole(minRole)`

---

## 💳 Subscription Plans

**Single source:** `server/src/config/planConfig.js` (`utils/subscriptionPlans.js` derives from it)

| Plan | Price/Mo | Members | Storage | Co-Pilots | Documents | Dashboards | Reports/Mo | Chat/Mo |
|------|----------|---------|---------|-----------|-----------|------------|------------|---------|
| FREE | $0 | 3 | 1GB | 1 | 50 | 2 | 10 | 50 |
| STARTER | $0 (self-service) | 5 | 5GB | 2 | 200 | 5 | 100 | 500 |
| PRO | $29.99 | 25 | 50GB | 10 | ∞ | ∞ | ∞ | ∞ |
| ENTERPRISE | $99.99 | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |

**Quota Enforcement:** Automatic via `checkResourceQuota()` middleware

**See [SAAS.md](./SAAS.md) Section 5 for quota customization!**

---

## 🚨 Critical Multi-Tenancy Rules for AI Agents

### ✅ ALWAYS Do

```javascript
// 1. Filter by organizationId
const dashboards = await prisma.dashboard.findMany({
  where: { organizationId: req.organizationId }  // ✅
});

// 2. Use middleware
router.get('/dashboards',
  tenantContext,        // ✅ Extract organization
  requireOrgAccess,     // ✅ Ensure org selected
  async (req, res) => { ... }
);

// 3. Check quotas before creation
router.post('/dashboards',
  checkResourceQuota('dashboards'),  // ✅
  async (req, res) => { ... }
);

// 4. Include organizationId when creating
await prisma.dashboard.create({
  data: {
    organizationId: req.organizationId,  // ✅
    title: 'Dashboard',
    // ...
  }
});
```

### ❌ NEVER Do

```javascript
// ❌ DON'T query without organizationId filter
const dashboards = await prisma.dashboard.findMany();  // ❌ Exposes all orgs!

// ❌ DON'T trust client-provided organizationId
const orgId = req.body.organizationId;  // ❌ Security risk!
// Always use: req.organizationId (from middleware)

// ❌ DON'T skip quota checks
router.post('/dashboards', async (req, res) => {  // ❌ No quota!
  // User can exceed limits
});

// ❌ DON'T allow changing organizationId
await prisma.dashboard.update({
  where: { id },
  data: {
    organizationId: newOrgId  // ❌ Data leak!
  }
});
```

**See [SAAS.md](./SAAS.md) Section 10 for complete best practices!**

---

## 📝 Demo Data (After Seed)

The seed (`npm run db:setup`) is **re-run-safe**.

**Organization 1: Acme Corporation (PRO Plan)**

- Owner: `admin@acme.com` / `admin123`
- Member: `user@acme.com` / `user123`
- Subscription: PRO
- Data: 1 dashboard, 1 document

**Organization 2: Demo Labs (FREE Plan)** — slug `demo-labs`

- Owner: `jane@example.com` / `user123`
- Subscription: FREE (limited)
- Data: 1 dashboard

**Test with these accounts to verify data isolation!**

---

## 🛠️ Common Tasks for AI Agents

### Build from the Blueprint (recommended first)

1. Read `.ai/blueprint/README.md`, then each stage's frontmatter `status` (Claude Code: run the `blueprint` skill)
2. Interview the owner to fill stages 00→08 — each stage file's embedded "Agent instructions" is self-guiding; write drafts in English. Starting from a raw idea? Stage 00 (ideation & evidence — real, dated field conversations) comes first; owners who operate where the problem lives complete it in one session from lived evidence
3. Get the owner's explicit approval per stage (`draft` → `approved`); only `approved` stages are build inputs
4. Data model: turn stages 05+07 into tenancy-correct Prisma models + migration + seed
5. Build one function/page at a time through the feature path below; record each in the stage's `built:` ledger
6. Run `npm run verify` after every build step

### Add a New Page

1. Create page in `client/src/pages/NewPage.jsx`
2. Use SDK components (`MMCard`, `MMButton`, etc.)
3. Add route in `client/src/App.jsx`
4. Add a nav item (`core: false`) to a section in `client/src/config/navigation.js` — do **not** edit `Sidebar.jsx`
5. Add translations in ALL 5 `client/src/locales/*.json`
6. If multi-tenant: filter by `organizationId`
7. Run `npm run verify`

### Add a New Database Model

1. Add to `server/prisma/schema.prisma`
2. If multi-tenant: add `organizationId` field + relation
3. Run `npx prisma migrate dev --name add_model`
4. Run `npx prisma generate`
5. Update seed script if needed
6. Create API routes with tenant middleware (Prisma via `getPrisma()`)

### Add a New Subscription Quota

1. Add to every plan's limits in `server/src/config/planConfig.js`
2. Add count logic to `checkQuota()` function
3. Use `checkResourceQuota('newResource')` in routes
4. Update `getUsageStats()` to track it
5. Document in [SAAS.md](./SAAS.md)

### Customize Color Scheme

1. Read [BRANDING.md](./BRANDING.md) Section 3
2. Pick a built-in palette: set `DEFAULT_PALETTE` in `client/src/config/themes.js` (gold, sapphire, graphite, teal, coral, violet, mint)
3. Or edit/add palette blocks in `client/src/sdk/styles/theme.css` (16-token contract, both dark + light blocks; brand ramp = `--primary`, `--primary-light`, `--on-primary`, `--primary-rgb`)
4. Test dark & light modes, and spot-check a second palette (the Settings → Appearance gallery switches instantly)

---

## 🔍 File Locations Cheat Sheet

| What You Need | File Location |
|---------------|---------------|
| **Prisma Schema** | `server/prisma/schema.prisma` |
| **Baseline Migration** | `server/prisma/migrations/000000000000_init/` |
| **Seed Data** | `server/prisma/seed.js` (re-run-safe) |
| **Subscription Plans** | `server/src/config/planConfig.js` (single source; `utils/subscriptionPlans.js` derives) |
| **Shared Prisma Client** | `server/src/sdk/database/client.js` (`getPrisma()`) |
| **Tenant Middleware** | `server/src/middleware/tenantContext.js` |
| **Quota Middleware** | `server/src/middleware/quotaCheck.js` |
| **Email Transport (active)** | `server/src/services/emailService.js` (Resend/SMTP/console) |
| **Main Server** | `server/src/index.js` (helmet, CORS, limits, error handlers) |
| **Routes** | `client/src/App.jsx` |
| **Sidebar Menu (config)** | `client/src/config/navigation.js` |
| **App Identity & Contacts** | `client/src/config/branding.js` |
| **SDK Components** | `client/src/sdk/components/` (import via the `../sdk` barrel) |
| **Theme CSS (single source)** | `client/src/sdk/styles/theme.css` (all 7 palettes) |
| **Theme Registry (palettes)** | `client/src/config/themes.js` (`DEFAULT_PALETTE`) |
| **Toasts/Confirms** | `client/src/contexts/ToastContext.jsx` (`useToast()`) |
| **Translations** | `client/src/locales/*.json` |
| **i18n Config** | `client/src/i18n.js` |
| **Environment** | `server/.env` (dev) + `server/.env.example` (kept complete by verify) |

---

## 📖 Documentation Reading Order

### For New Developers

1. **[README.md](./README.md)** - Get overview (15 min)
2. **[SETUP.md](./SETUP.md)** - Set up locally (30 min)
3. **[SAAS.md](./SAAS.md)** - Understand architecture (60 min)
4. **[BRANDING.md](./BRANDING.md)** - When customizing (20 min)
5. **[DEPLOYMENT.md](./DEPLOYMENT.md)** - When deploying (30 min)

### For AI Agents Starting a Task

1. **[README.md](./README.md)** - Quick context
2. **[SAAS.md](./SAAS.md)** - If touching multi-tenant features
3. **Relevant section** of other docs as needed

### For Quick Customization

1. **[BRANDING.md](./BRANDING.md)** - Logo, colors, fonts
2. **[SAAS.md](./SAAS.md) Section 5** - If changing subscription plans

### For Deployment

1. **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Full deployment guide
2. **[SAAS.md](./SAAS.md)** - Multi-tenancy considerations

---

## ⚡ Quick Commands

### Setup & Development (folder root)

```bash
node scripts/init-app.js --name "My App"  # First run only: turn the copy into YOUR app
npm run setup        # Install server + client deps, prisma generate
npm run db:setup     # prisma migrate deploy + seed (baseline migration included)
npm run dev          # Server (http://localhost:3000) + client (http://localhost:5173)
npm run verify       # Six-check integrity gate — run after structural changes
npm run lint         # Advisory ESLint
npm run sync-docs    # Propagate root docs to client/public/docs
npm run release-check  # Fresh-copy install/build/boot gate (--with-db "<url>" adds DB smoke)
```

### Database

```bash
cd server
npx prisma studio    # Open Prisma Studio (http://localhost:5555)
npx prisma migrate dev  # Create & run a NEW migration (development)
npx prisma generate  # Regenerate Prisma client
npm run prisma:seed  # Reseed database (re-run-safe)
```

### Production Build

```bash
cd client
npm run build        # Build for production → dist/

cd server
npm start            # Start production server
```

---

## 🎯 Template Capabilities Summary

### ✅ What's Included

- ✅ **Multi-tenant SAAS** architecture (complete data isolation)
- ✅ **Authentication** (JWT with bcrypt)
- ✅ **Authorization** (User roles + Organization roles)
- ✅ **Subscription management** (4 tiers with quotas)
- ✅ **Team collaboration** (invitations, roles, permissions)
- ✅ **Analytics** (SQL dashboards with charts)
- ✅ **AI services** (Co-Pilot, Report Bot)
- ✅ **Document management** (S3-ready)
- ✅ **Multi-language** (5 languages + RTL; 610 keys per locale, incl. all 5 auth pages)
- ✅ **Premium UI** (20 SDK components + Executive Gold theme)
- ✅ **Security hardening** (helmet, env-driven CORS, rate limits, authenticated AI proxy, password policy)
- ✅ **Responsive design** (mobile-friendly)
- ✅ **Comprehensive docs** (synced into the in-app `/docs` hub)

### What Developers Need to Add

- Domain-specific business logic
- Custom API endpoints
- Additional database models
- Production database instance
- Domain name & SSL
- Optional: Payment processing (Stripe integration)
- Optional: An email API key (`RESEND_API_KEY` or SMTP — the transport itself ships in `emailService.js`)
- Optional: Advanced AI features

---

## 🆘 Getting Help

### Documentation Hierarchy

1. **[SAAS.md](./SAAS.md)** - Multi-tenancy, architecture, data isolation
2. **[SETUP.md](./SETUP.md)** - Installation, troubleshooting
3. **[BRANDING.md](./BRANDING.md)** - Customization
4. **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Production deployment
5. **[README.md](./README.md)** - Quick overview

### Common Questions

**Q: How do I add a new tenant-scoped model?**  
**A:** See [SAAS.md](./SAAS.md) Section 3.3 - "Prisma Best Practices"

**Q: How do I customize subscription plans?**  
**A:** See [SAAS.md](./SAAS.md) Section 5.2 - "Customizing Plans"

**Q: How do I change the logo?**  
**A:** See [BRANDING.md](./BRANDING.md) Section 1 - "Changing Logos"

**Q: How do I deploy to AWS?**  
**A:** See [DEPLOYMENT.md](./DEPLOYMENT.md) Section "Option 2: AWS Deployment"

**Q: Database connection fails?**  
**A:** See [SETUP.md](./SETUP.md) Troubleshooting - "Database Connection Failed"

---

## ✅ Pre-Development Checklist for AI Agents

Before starting any task, verify:

- [ ] I've read [README.md](./README.md) for context
- [ ] I understand this is a **multi-tenant SAAS** platform
- [ ] I know every tenant-scoped model needs `organizationId`
- [ ] I know to use `tenantContext` middleware on protected routes
- [ ] I know to check quotas before creating resources
- [ ] I know to filter ALL queries by `organizationId`
- [ ] I have the relevant documentation section open
- [ ] I understand the color scheme (Executive Gold)
- [ ] I know the SDK components available to use
- [ ] I'm ready to maintain existing code patterns

---

## 🎉 Summary for AI Agents

**This is a production-ready multi-tenant SAAS template.**

**6 Documentation Files:**

1. **README.md** - Overview (~350 lines)
2. **SETUP.md** - Installation (~450 lines)
3. **BRANDING.md** - Customization (~500 lines)
4. **DEPLOYMENT.md** - Production (~550 lines)
5. **SAAS.md** - Multi-tenancy (~900 lines) ⭐⭐⭐ **Backend/Multi-Tenancy**
6. **V4_SDK_REFERENCE.md** - UI Components (~600 lines) ⭐⭐ **Frontend/UI**

**Key Takeaways:**

- 🔒 **Always** filter by `organizationId` for tenant data (backend)
- 🛡️ **Always** use `tenantContext` middleware (backend)
- 📊 **Always** check quotas before resource creation (backend)
- 🎨 **Always** use SDK components for consistent UI (frontend)
- 🌐 **Always** use i18n keys for multi-language support (frontend)
- 📚 **Read** [SAAS.md](./SAAS.md) for backend/multi-tenant features
- 📚 **Read** [V4_SDK_REFERENCE.md](./V4_SDK_REFERENCE.md) for frontend/UI components

**You're ready to build! 🚀**
