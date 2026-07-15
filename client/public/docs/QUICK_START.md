# 🚀 YourApp by MicroMind — Quick Start Guide

> **Build a full SAAS MicroApp in under 10 minutes** using AI-assisted deployment.
>
> This guide uses a **10-prompt sequence** designed for AI coding assistants (Google Antigravity + Claude Opus 4.6, Cursor, Copilot, etc.).

---

## Prerequisites

Before starting, ensure you have:

- ✅ **Node.js 18.18+** — `node --version` (`.nvmrc` pins 20)
- ✅ **PostgreSQL 14+** — running locally or remote (Render, Railway, Supabase)
- ✅ **npm** — `npm --version`
- ✅ **An IDE with AI assistant** — Google Antigravity (recommended), Cursor, or VS Code + Copilot
- ✅ **MicroMind Core keys** — Get yours at [create.aimicromind.com](https://create.aimicromind.com)

---

## Stage 1: Deploy (10 minutes)

### Prompt 0 — Preflight Check

Paste this into your AI assistant:

```
Read the AI constitution file at .ai/constitution.md — this contains all SDK, theme, i18n, and coding standards you must follow.

Then verify: Node.js 18+, PostgreSQL 14+, and npm are installed.
Report any missing prerequisites.
```

### Prompt 1 — Initialize Project

```
The YourApp by MicroMind template folder was copied to D:\<YOUR_APP_NAME> (folder copy — there is no git repository).
From the folder root:
1. Initialize the app: node scripts/init-app.js --name "<YOUR_APP_NAME>"
   (renames packages/title/banner, removes template-internal files, stamps app.meta.json; idempotent, supports --dry-run)
2. Install everything: npm run setup
   (installs server + client dependencies and runs prisma generate)
Report status.
```

### Prompt 2 — Configure Environment

```
Copy server/.env.example to server/.env and set these values:
- DATABASE_URL="<your-postgresql-connection-string>"
- JWT_SECRET=<generate with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))">
  (REQUIRED — the server refuses to boot if JWT_SECRET is missing or shorter than 32 chars)
- AI_API_URL="https://dev.aimicromind.com"
- AI_API_KEY="<your-micromind-api-key>"
- AI_CHATFLOW_ID="<your-ai-agent-id>"
- AWS S3 keys (only if using file uploads)
```

### Prompt 3 — Database Setup

```
From the folder root, run:
  npm run db:setup
This applies the committed baseline migration (prisma migrate deploy works on a
fresh database) and seeds demo data (2 organizations + 3 demo users).
Verify tables were created successfully.

Note: only if this database was created by a pre-1.2.0 copy of the template
(with `prisma db push`), first run once:
  cd server && npx prisma migrate resolve --applied 000000000000_init
```

### Prompt 4 — Launch & Verify

```
Start both dev servers from the folder root: npm run dev
(server on port 3000 + client on port 5173 together).
Test the health endpoint at http://localhost:3000/api/health.
Open browser to http://localhost:5173.
Login with the seeded demo credentials: admin@acme.com / admin123.
Verify: sidebar renders, pages load, authentication works.
Run `npm run verify` to confirm all six checks pass (preflight, template
integrity, i18n, .env.example completeness, hygiene, docs sync).
```

---

## Stage 2: Design & Build (1-4 hours)

### Prompt 5 — App Design

```
I want to build a <YOUR_APP_DESCRIPTION>.
Help me create:
1. Business goals, objectives, and target user (ICP)
2. Functional and non-functional feature list
3. UX wireframes and user flows
4. Database ERD and API design
5. UI screen list with sidebar navigation

Here are my initial design documents: <attach or paste your docs>
```

### Prompt 6 — Build the App

```
Based on the approved design, implement the application:
1. Create Prisma models and run migrations
2. Create backend API routes in server/src/routes/app.js (mounted at /api/app)
3. Add service methods in client/src/services/appService.js
4. Create page components in client/src/pages/
5. Add sidebar navigation in client/src/config/navigation.js (add core:false items; never remove core:true)
6. Add translations to ALL 5 locale files (en, ar, fr, de, sw)
7. Follow the constitution rules: CSS variables, SDK components, i18n, multi-tenancy
8. Run `npm run verify` — it must pass (no protected SDK/page/core-nav removed, i18n complete)

CRITICAL: Add translations to ALL 5 locale files for every new text string.
```

### Prompt 7 — Polish

```
Polish all pages to match the Executive Gold design standard.
Reference the constitution at .ai/constitution.md for CSS variables and SDK usage.

Checklist:
- [ ] All pages use CSS variables (no hardcoded colors)
- [ ] All 5 locale files (en, ar, fr, de, sw) have complete translations
- [ ] Dark mode and light mode both render correctly
- [ ] SDK components (MMCard, MMButton, MMTable, etc.) used consistently
- [ ] Responsive layout works on mobile, tablet, and desktop
- [ ] Test in both dark AND light modes
```

---

## Stage 3: Go-to-Market (1-2 hours)

### Prompt 8 — Product Website

```
Build a product landing page for <YOUR_APP_NAME> with:
1. Hero section with value proposition
2. Feature showcase with icons
3. Pricing section (if applicable)
4. Screenshots/demo section
5. Call-to-action and sign-up
6. Footer with social links

Use the Executive Gold design system (dark theme, gold accents).
```

### Prompt 9 — Sales Flyer

```
Create a print-ready sales flyer (HTML) for <YOUR_APP_NAME> that includes:
- Product name and tagline
- Top 5 features with benefits
- Pricing tiers
- Contact information
- Professional design optimized for printing as PDF
```

### Prompt 10 — Marketing Posts

```
Generate the first 5 social media posts for <YOUR_APP_NAME>:
1. Launch announcement
2. Feature highlight (top feature)
3. Problem/solution story
4. Customer testimonial template
5. Call-to-action post

Create posts for LinkedIn and X (Twitter), with appropriate hashtags.
```

---

## What's Included

| Feature | Details |
|---------|---------|
| **UI SDK** | 20 Executive Gold components (MMCard, MMButton, MMTable, MMModal, MMToast, etc.) |
| **Authentication** | JWT-based with role management (Admin, Manager, User, Viewer) |
| **Multi-Tenancy** | Organization-scoped data isolation |
| **AI Co-Pilots** | MicroMind Core integration with multi-agent support |
| **SQL Dashboards** | AI-powered analytics with chart generation |
| **Report Bot** | AI-generated PDF reports |
| **Document Storage** | AWS S3 with presigned URL security |
| **i18n** | 5 languages (EN, AR, FR, DE, SW) with RTL support |
| **Design System** | Executive Gold V4 with dark/light mode |

---

## License

This template is licensed under the **Apache License 2.0**. See [LICENSE](./LICENSE) for details.

Built with ❤️ by [AI MicroMind](https://aimicromind.com)
