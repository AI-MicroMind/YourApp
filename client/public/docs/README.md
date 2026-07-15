# YourApp by MicroMind

> **Build a full SAAS MicroApp in under 10 minutes** with AI-assisted deployment.

A modern, full-stack SAAS application template built with **React**, **Node.js**, **PostgreSQL**, and **Prisma**. Features the **Executive Gold** design system (dark/light mode × 7 brand palettes), V4 UI SDK, AI Co-Pilots via **MicroMind Core**, multi-tenant SAAS architecture, and comprehensive multi-language support across 5 locales.

[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

## ⚡ What You Get

| Feature | Description |
|---------|-------------|
| 🎨 **Executive Gold Design** | Dark/light mode × 7 brand palettes (4 B2B + 3 B2C, Executive Gold default), V4 SDK with 20 premium components, glassmorphism, micro-animations |
| 🤖 **AI Co-Pilots** | Multi-agent chat with MicroMind Core, Report Bot, SQL dashboards |
| 🏢 **SAAS Architecture** | Multi-tenancy, subscriptions, quotas, team management, role-based access |
| 🌍 **5 Languages** | English, Arabic (RTL), French, German, Swahili — add more in minutes |
| 📁 **Document Management** | AWS S3 integration, file upload/download, media preview, tag-based search |
| 📊 **Analytics Engine** | SQL Dashboard Builder, AI-powered reports, chart exports (PNG/CSV) |
| 🔐 **Auth & Security** | JWT auth, 4 roles (Admin/Manager/User/Viewer), helmet, rate limiting, protected routes |
| 📚 **Built-in Docs Hub** | 18 documentation files accessible at `/docs` inside your app |
| 🚀 **Go-to-Market Tools** | AI prompt guides for websites, marketing materials, and sales flyers |
| 🧭 **The Blueprint** | Guided ideation + founder interview → machine-readable app spec (`.ai/blueprint/`) any AI coding agent builds features from, gated by `npm run verify` |

---

## 🚀 Quick Start

> **New to MicroMind?** See **[QUICK_START.md](./QUICK_START.md)** for the full AI-assisted 10-prompt deployment guide.

### Prerequisites

- **Node.js** 18.18+ and npm (`.nvmrc` pins 20; lockfiles are committed, so `npm ci` works)
- **PostgreSQL** 14+
- **An AI-enabled IDE** — Google Antigravity (recommended), Cursor, or VS Code + Copilot
- **MicroMind Core keys** — Get yours at [create.aimicromind.com](https://create.aimicromind.com)

### Setup in 6 Steps

The template is distributed as a **folder copy** (no git repository to clone). From the folder you copied:

```bash
# 1. Copy the template folder to your new app directory, then open it
#    (e.g. D:\my-app or ~/my-app)

# 2. Initialize YOUR app (renames packages/title/banner, removes
#    template-internal files, stamps app.meta.json; supports --dry-run)
node scripts/init-app.js --name "My App"

# 3. Install everything (server + client + prisma generate)
npm run setup

# 4. Configure environment
cp server/.env.example server/.env
# Set DATABASE_URL and JWT_SECRET (server refuses to boot if JWT_SECRET
# is missing or shorter than 32 chars). Generate one:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 5. Create tables + demo data (prisma migrate deploy + seed —
#    a baseline migration ships with the template, so this works on a fresh DB)
npm run db:setup

# 6. Start both dev servers (server :3000 + client :5173)
npm run dev
```

**Open** <http://localhost:5173> and login with `admin@acme.com` / `admin123`

Seeded demo accounts:

| Email | Password | Role |
|-------|----------|------|
| `admin@acme.com` | `admin123` | OWNER of Acme Corporation (PRO plan) |
| `user@acme.com` | `user123` | MEMBER of Acme Corporation |
| `jane@example.com` | `user123` | OWNER of Demo Labs (FREE plan) |

> ⚠️ **Change default credentials in production!**
>
> **Upgrading an app created before 1.2.0?** If your database was created with
> `prisma db push`, run this once before using `migrate deploy`:
> `npx prisma migrate resolve --applied 000000000000_init`

---

## 📁 Project Structure

```
YourApp-by-MicroMind/
├── client/                    # React frontend
│   ├── src/
│   │   ├── sdk/              # V4 UI Component Library (20 components)
│   │   ├── components/       # App components
│   │   ├── config/           # navigation.js (sidebar) + branding.js (identity/contacts)
│   │   ├── pages/            # Page components
│   │   ├── services/         # API clients (shared axios instance)
│   │   └── locales/          # i18n translations (5 languages)
│   └── public/
│       └── docs/             # 18 documentation markdown files (synced from root)
│
├── server/                    # Node.js backend
│   ├── src/
│   │   ├── routes/           # API routes
│   │   ├── controllers/      # Business logic
│   │   ├── config/           # planConfig.js (subscription plans), micromind.js
│   │   └── sdk/              # Backend SDK (responses, middleware, services)
│   ├── prisma/
│   │   ├── schema.prisma     # Database schema
│   │   ├── migrations/       # Baseline migration (000000000000_init) + yours
│   │   └── seed.js           # Demo data (re-run-safe)
│   └── .env.example          # Environment template
│
├── scripts/                   # init-app, dev, verify, sync-docs, release-check
├── .ai/                       # AI constitution (coding standards)
├── QUICK_START.md             # 10-prompt deployment guide
├── CONTRIBUTING.md            # How to contribute
├── CHANGELOG.md               # Release history
├── LICENSE                    # Apache 2.0
├── NOTICE                     # Attribution
└── README.md                  # This file
```

---

## 🗄️ Database Schema

**Core Models:**

| Model | Purpose |
|-------|---------|
| User | Authentication & user management with roles |
| Session | JWT session tracking |
| Dashboard | SQL analytics dashboards |
| Report | AI-generated reports |
| Document | File management with S3 |
| ChatHistory | AI conversation logs |

See `server/prisma/schema.prisma` for the full schema.

---

## 🎨 UI Component Library (V4 SDK)

**20 premium components** with Executive Gold theming, exported from the SDK barrel (`client/src/sdk/index.js`):

```
MMCard, MMButton, MMBadge, MMSpinner, MMEmptyState,
MMModal, MMToast (+ MMToastStack),
MMTable, MMSearch, MMSelect, MMFilterBar, MMPagination,
MMInput, MMTextarea, MMCheckbox, MMSwitch, MMDrawer
```

**Modules:** MMMap, MMCalendarBoard, MMFileImport

New in 1.2.0: `MMSpinner`, `MMModal`, `MMToast`/`MMToastStack`, and `MMEmptyState`. SDK components are translation-agnostic — every user-visible string is a prop; pages pass `t()` values.

**Usage:**

```jsx
import { MMButton, MMCard } from '../sdk';

<MMCard title="My Feature">
  <MMButton variant="gold">Get Started</MMButton>
</MMCard>
```

See **[V4_SDK_REFERENCE.md](./V4_SDK_REFERENCE.md)** for full API documentation.

---

## 🌐 Multi-Language Support

| Language | Code | Direction |
|----------|------|-----------|
| English | `en` | LTR (default) |
| Arabic | `ar` | RTL |
| French | `fr` | LTR |
| German | `de` | LTR |
| Swahili | `sw` | LTR |

**Add a new language:**

1. Create `client/src/locales/{lang}.json`
2. Copy keys from `en.json` and translate
3. Register in `client/src/i18n.js`

---

## 📖 Documentation

All documentation is available at **`/docs`** inside your running app, or as markdown files:

### Getting Started

- **[QUICK_START.md](./QUICK_START.md)** — AI-assisted 10-prompt deployment guide
- **[SETUP.md](./SETUP.md)** — Detailed setup instructions
- **[DEPLOYMENT_INSTRUCTIONS.md](./DEPLOYMENT_INSTRUCTIONS.md)** — Step-by-step environment setup
- **[EXTENDING_YOUR_APP.md](./client/public/docs/EXTENDING_YOUR_APP.md)** — Build pages with AI prompt sequences

### Architecture & SDKs

- **[V4_SDK_REFERENCE.md](./V4_SDK_REFERENCE.md)** — 16 frontend components
- **[BACKEND_SDK_AGENTS_GUIDE.md](./BACKEND_SDK_AGENTS_GUIDE.md)** — Server-side SDK
- **[AI_AGENTS_GUIDE.md](./AI_AGENTS_GUIDE.md)** — MicroMind Core AI integration
- **[SAAS.md](./SAAS.md)** — Multi-tenancy, subscriptions, quotas
- **[BRANDING.md](./BRANDING.md)** — Customize colors, logos, typography

### Deployment & Go-to-Market

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** — Production deployment (Vercel, AWS, DO, VPS)
- **[WEBSITE_AND_MARKETING.md](./client/public/docs/WEBSITE_AND_MARKETING.md)** — Build marketing sites with AI
- **[SALES_FLYERS.md](./client/public/docs/SALES_FLYERS.md)** — Create print-ready sales materials

### Example Apps

- Credit Control, Order Cycle, OTax, TeamSync, Oracle ERP Integration

---

## 🧩 Building a New App (AI Builder Rules & Template Integrity)

This is a **base template** — copy it to start a new app. To keep new builds clean and
consistent, the rules your agentic IDE needs are placed where each tool auto-loads them:

| IDE / Agent | Auto-loaded file |
|-------------|------------------|
| Claude Code | [`CLAUDE.md`](./CLAUDE.md) |
| Google Antigravity / Gemini | [`GEMINI.md`](./GEMINI.md), [`AGENTS.md`](./AGENTS.md) |
| Cursor | [`.cursor/rules/yourapp.mdc`](./.cursor/rules/yourapp.mdc) |
| Any agent | [`AGENTS.md`](./AGENTS.md) + [`.ai/constitution.md`](./.ai/constitution.md) |

**Protected by default — never delete:** the SDKs (`client/src/sdk`, `server/src/sdk`)
and the core sidebar sections — **My Co-Pilots, Documents, Dashboards, Report Bot,
Reports Explorer, Documentation, Campus** (declared in
[`client/src/config/navigation.js`](./client/src/config/navigation.js)). The full list is
in [`TEMPLATE.lock.md`](./TEMPLATE.lock.md) / [`template.manifest.json`](./template.manifest.json).

**Verify after every build or large change:**

```bash
npm run verify
```

`npm run verify` runs **six checks**: preflight (syntax + SDK load) → template integrity (protected SDKs/pages/core-nav + manifest↔package version sync) → i18n completeness → `.env.example` completeness (every `process.env` / `import.meta.env` var documented) → hygiene (no internal files, no contacts outside `branding.js`, no theme tokens outside `theme.css`, no hex colors in JSX, theme palette contract) → docs sync check.

A non-zero exit means something protected was removed or a convention was broken — fix it before shipping.

---

## 🔒 Security (hardened in 1.2.0)

- **All `/api/v1/ai` routes require authentication** — the generic chat proxy is no longer anonymous.
- **helmet** is enabled; **CORS** honors the `CORS_ORIGIN` env var (comma-separated list or `*`; default `http://localhost:5173`); JSON body limit is **1 MB**.
- **Rate limiting** (in-memory, per IP): auth endpoints (login/register/forgot/reset/accept-invite) **5 attempts / 15 min**; AI + Co-Pilot routes **100 req/min**. For multi-instance production deployments, swap in a Redis-backed store.
- **Password policy**: minimum 8 characters with uppercase + lowercase + number — enforced on register, change-password, accept-invite, reset-password, and admin member-reset.
- **JWT_SECRET is mandatory**: the server refuses to boot if it is missing or shorter than 32 characters.
- **Tenant scoping is enforced, not advisory**: dashboard `/render` rejects AI-generated SQL lacking an `organizationId` filter, layout updates only touch cards belonging to the dashboard, and AI UUID→name rehydration is scoped to the caller's org.

---

## 🔧 Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, React Router, i18next, Axios, Lucide Icons |
| **Backend** | Node.js, Express, Prisma ORM, JWT, bcrypt, Socket.IO |
| **Database** | PostgreSQL 14+ |
| **AI Engine** | MicroMind Core (Flowise-based), multi-agent orchestration |
| **Storage** | AWS S3 (optional) |
| **Design** | Dark/light mode × 7 brand palettes (Executive Gold default), V4 SDK (20 components) |

---

## 🛠️ Scripts

### Root (setup, dev, and guardrails)

```bash
npm run init-app          # node scripts/init-app.js --name "My App" — turn a fresh copy into YOUR app
npm run setup             # Install server + client deps, prisma generate
npm run dev               # Start server (:3000) + client (:5173) together (scripts/dev.js)
npm run db:setup          # prisma migrate deploy + seed (baseline migration included)
npm run verify            # Six checks: preflight → integrity → i18n → .env.example → hygiene → docs sync
npm run verify:template   # Protected SDKs/pages/core-nav only
npm run verify:i18n       # All 5 locales complete
npm run lint              # Advisory ESLint (client)
npm run sync-docs         # Propagate root docs to client/public/docs (sync-docs:check to verify only)
npm run release-check     # Fresh-copy install/build/boot gate; add --with-db "<url>" for migrate+seed+login smoke
```

### Client

```bash
npm run dev          # Start dev server (Vite)
npm run build        # Build for production
npm run preview      # Preview production build
```

### Server

```bash
npm run dev               # Start with nodemon
npm start                 # Production server
npm run prisma:generate   # Generate Prisma client
npm run prisma:deploy     # Apply committed migrations (production-safe)
npm run prisma:seed       # Seed demo data (re-run-safe)
npm run prisma:studio     # Open Prisma Studio
```

---

## 🤝 Contributing

We welcome contributions! Please see **[CONTRIBUTING.md](./CONTRIBUTING.md)** for guidelines.

**Quick overview:**

1. Work on a fresh copy of the template folder
2. Make your change following the code style rules
3. Run `npm run verify` (must exit 0) and `npm run release-check`
4. Share the change with the MicroMind team (Discord or support email)

---

## 💬 Community

- 💬 **[Discord](https://discord.gg/aimicromind)** — Chat with the team and other developers, ask questions, report bugs
- 🌐 **[create.aimicromind.com](https://create.aimicromind.com)** — Get your MicroMind keys

---

## 📝 License

This project is licensed under the **Apache License 2.0** — see the [LICENSE](./LICENSE) file for details.

Copyright 2026 AI MicroMind LLC. See [NOTICE](./NOTICE) for third-party attributions.

---

**Happy building! 🚀**
