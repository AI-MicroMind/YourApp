# YourApp by MicroMind — Deployment Instructions

> **Use this document as the FIRST PROMPT in a new IDE AI session** to deploy the template on a fresh location and database.

---

## 🎯 Objective

Deploy the YourApp by MicroMind to a new working directory with a fresh PostgreSQL database. The template includes:

- React + Vite frontend with Executive Gold design system
- Node.js + Express backend with JWT auth
- PostgreSQL database via Prisma ORM
- MicroMind Core AI integration (Co-Pilots, Report Bot)
- Multi-language support (5 languages, RTL-ready)
- V4 UI SDK (20 premium components)

---

## 📋 Step-by-Step Deployment

### Step 1: Copy Template to New Location & Initialize

The template is distributed as a **folder copy** (no git repository). Copy it, then run the initializer:

```powershell
# Copy from wherever your template folder lives to your new app directory
Copy-Item -Path "<path-to-template>\*" -Destination "D:\<YOUR_APP_NAME>" -Recurse
cd D:\<YOUR_APP_NAME>

# Turn the copy into YOUR app: renames packages/title/banner, removes
# template-internal files, stamps app.meta.json (idempotent; supports --dry-run)
node scripts/init-app.js --name "<YOUR_APP_NAME>"
```

### Step 2: Install Dependencies

```powershell
# One command from the folder root: server + client install + prisma generate
npm run setup
```

### Step 3: Create the PostgreSQL Database

Create a fresh PostgreSQL database for the new app:

```sql
CREATE DATABASE your_app_db;
```

### Step 4: Configure Server Environment

Copy `server/.env.example` to `server/.env` and set these variables:

```env
# === DATABASE ===
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/your_app_db?schema=public"

# === AUTH ===
# REQUIRED — the server refuses to boot if JWT_SECRET is missing or < 32 chars.
# Generate: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
JWT_SECRET="<paste-generated-secret>"
JWT_EXPIRES_IN="7d"

# === SERVER ===
PORT=3000
NODE_ENV=development

# === AI INTEGRATION (MicroMind Core) ===
AI_API_URL="https://dev.aimicromind.com"
AI_API_KEY="your-micromind-api-key"
AI_CHATFLOW_ID="your-default-ai-agent-id"

# === AWS S3 (for document storage & profile-picture uploads) ===
# AWS_ACCESS_KEY_ID="your-key"
# AWS_SECRET_ACCESS_KEY="your-secret"
# AWS_REGION="eu-west-1"
# AWS_S3_BUCKET="your-bucket-name"
```

### Step 5: Initialize Database Schema + Seed

```powershell
# From the folder root: prisma migrate deploy + seed in one command.
# A baseline migration (server/prisma/migrations/000000000000_init/) is
# committed, so migrate deploy works on a fresh database.
npm run db:setup
```

> **Pre-1.2.0 databases** (created with `prisma db push`): run once, before
> ever using migrate deploy:
> `cd server; npx prisma migrate resolve --applied 000000000000_init`

Seeding creates (re-run-safe):

- **Organization 1:** Acme Corporation (PRO plan) — Owner `admin@acme.com` / `admin123`, Member `user@acme.com` / `user123`
- **Organization 2:** Demo Labs (FREE plan) — Owner `jane@example.com` / `user123`
- **Sample Dashboard** and **Document** records

### Step 6: Start Development Servers

```powershell
# One command from the folder root — server (port 3000) + client (port 5173)
npm run dev
```

### Step 7: Verify Deployment

1. Open <http://localhost:5173>
2. Login with the seeded demo credentials (`admin@acme.com` / `admin123`)
3. Verify sidebar navigation works
4. Check Settings page (theme toggle, language switcher)
5. Check AI Chat on Report Bot or Co-Pilots page
6. Run `npm run verify` — all six checks must pass

---

## ⚠️ Important Notes

### Backend is Stub Routes

The `server/src/routes/app.js` returns empty data for its stub endpoints. This is intentional — the base template provides the UI framework. When building your app, **replace the stub routes with real Prisma queries** connected to your domain-specific data.

### Optional SDK Service Packages

The backend SDK ships extra services that **lazy-load** their heavy dependency only when used, so a plain `npm install` stays lean and boots clean. Install a package only if you use that service:

| Service | Install |
|---------|---------|
| PDF generation (`services.pdf`) | `npm i puppeteer` |
| OpenAI (`services.ai`) | `npm i openai` (+ set `OPENAI_API_KEY`) |
| Redis cache (`services.cache`) | `npm i ioredis` (falls back to in-memory otherwise) |
| SendGrid email (`services.email`) | `npm i @sendgrid/mail` (when `EMAIL_PROVIDER=sendgrid`) |

Calling one without its package throws a clear "install &lt;pkg&gt;" error **at call time** — never at boot. See `server/src/sdk/README.md`.

### Customization Checklist

After deployment, customize:

| Item | File(s) | What to Change |
|------|---------|----------------|
| **App Identity & Contacts** | `client/src/config/branding.js` | appName, tagline, logo path, support email, website/community URLs, socials (single source — `init-app.js` sets appName) |
| **Branding assets** | `client/public/assets/logo.png` | Replace logo |
| **Seed Data** | `server/prisma/seed.js` | Organization name, admin email/password |
| **AI Agent** | `server/.env` or `server/src/routes/ai.js` | AI Agent ID for your domain |
| **Colors** | `client/src/sdk/styles/theme.css` | Theme variables (the single source of CSS tokens) |
| **Subscription plans** | `server/src/config/planConfig.js` | Plan names, prices, limits, features |

### Theme System

- Dark/Light mode is controlled by `data-theme` attribute on `<html>`
- CSS variables are defined in **one place**: `client/src/sdk/styles/theme.css` (imported by `main.jsx` before `index.css`; `index.css` holds only global element styles). `npm run verify` fails if theme tokens are defined anywhere else.
- **Always use CSS variables** (e.g., `var(--bg-page)`, `var(--text-primary)`) — never hardcode hex colors

### Constitution File

See `.ai/constitution.md` in the template root — this file guides AI coding assistants to follow the app's standards, conventions, and SDK usage patterns.
