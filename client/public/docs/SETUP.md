# 📘 Setup Guide

Detailed step-by-step instructions for setting up the **YourApp by MicroMind**.

---

## 📋 Prerequisites

Before you begin, ensure you have:

### Required Software

- **Node.js** 18.18+ ([Download](https://nodejs.org/)) — `.nvmrc` pins 20; lockfiles are committed, so `npm ci` works
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **npm** 9.0+ (comes with Node.js)

### Optional Tools

- **Prisma Studio** (included with Prisma)
- **VS Code** (recommended IDE)
- **Postman** or **Thunder Client** (API testing)

---

## 🚀 Step-by-Step Setup

### Step 1: Copy the Template Folder

The template is distributed as a **folder copy** — there is no git repository to clone. Copy the entire template folder to your new app's location, then open a terminal in that folder:

```bash
# Windows (PowerShell)
Copy-Item -Path "<path-to-template>\*" -Destination "D:\my-app" -Recurse
cd D:\my-app

# macOS/Linux
cp -R <path-to-template> ~/my-app
cd ~/my-app
```

Then initialize it as **your** app (renames the npm packages, browser title, and server banner; removes template-internal files; stamps `app.meta.json` with the template version; runs verify):

```bash
node scripts/init-app.js --name "My App"
```

The initializer is idempotent (re-running is a no-op) and supports `--dry-run` to preview changes.

---

### Step 2: Install Dependencies

One command from the folder root installs server + client and runs `prisma generate`:

```bash
npm run setup
```

---

### Step 3: PostgreSQL Database Setup

#### Option A: Local PostgreSQL

1. **Create Database:**

   ```bash
   psql -U postgres
   CREATE DATABASE micromind_base;
   \q
   ```

2. **Verify Database:**

   ```bash
   psql -U postgres -d micromind_base
   \dt  # Should show empty (no tables yet)
   \q
   ```

#### Option B: Docker PostgreSQL

```bash
docker run --name micromind-postgres \
  -e POSTGRES_PASSWORD=yourpassword \
  -e POSTGRES_DB=micromind_base \
  -p 5432:5432 \
  -d postgres:14
```

---

### Step 4: Configure Environment Variables

#### Server Configuration

```bash
cd server
cp .env.example .env
```

**Edit `.env` file:**

```bash
# Database - UPDATE THIS
DATABASE_URL="postgresql://username:password@localhost:5432/micromind_base"

# JWT - REQUIRED: the server REFUSES TO BOOT if JWT_SECRET is missing
# or shorter than 32 characters
JWT_SECRET="<paste-generated-secret>"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"

# CORS (comma-separated list, or * for any origin)
CORS_ORIGIN="http://localhost:5173"
```

**Generate a strong JWT_SECRET:**

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Replace:**

- `username` → your PostgreSQL username (default: `postgres`)
- `password` → your PostgreSQL password
- `micromind_base` → your database name (if different)

#### Client Configuration

```bash
cd ../client
cp .env.example .env
```

**Edit `.env` file:**

```bash
VITE_API_URL=http://localhost:3000
VITE_ENV=development
```

---

### Step 5: Initialize Database

One command from the folder root applies the committed migrations **and** seeds demo data:

```bash
npm run db:setup
```

This runs `prisma migrate deploy` + the seed script. A baseline migration (`server/prisma/migrations/000000000000_init/`) ships with the template, so `migrate deploy` works on a completely fresh database. The seed is re-run-safe.

> **Upgrading a pre-1.2.0 app?** If your database was originally created with
> `prisma db push` (the pre-1.2.0 flow), tell Prisma the baseline is already
> applied — once, before ever running `migrate deploy`:
>
> ```bash
> cd server
> npx prisma migrate resolve --applied 000000000000_init
> ```

**Verify in Database:**

```bash
psql -U postgres -d micromind_base
\dt  # Shows 12 tables: organizations, organization_members, subscriptions,
     # invitations, users, sessions, password_reset_tokens, dashboards,
     # cards, reports, documents, chat_history
\q
```

**Seeded demo data:**

```
📝 Demo Credentials:
   Organization 1: Acme Corporation (PRO plan)
   - Owner:   admin@acme.com / admin123
   - Member:  user@acme.com / user123

   Organization 2: Demo Labs (FREE plan)
   - Owner:   jane@example.com / user123
```

---

### Step 6: Verify Database Schema

Open **Prisma Studio**:

```bash
cd server
npx prisma studio
```

**Browser opens at:** `http://localhost:5555`

**Verify:**

- ✅ `users` table has 3 records
- ✅ `organizations` table has 2 records
- ✅ `dashboards` and `documents` tables have sample records

---

### Step 7: Start Development Servers

One command from the folder root starts both (via `scripts/dev.js`; Ctrl+C stops both):

```bash
npm run dev
```

You can also run them separately:

#### Terminal 1: Start Backend

```bash
cd server
npm run dev
```

**Expected output:**

```
🚀 YourApp by MicroMind Server
📡 Server running on port 3000
🌍 Environment: development
✅ Health check: http://localhost:3000/api/health
```

**Test Health Check:**

```bash
curl http://localhost:3000/api/health
```

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2026-02-01T14:56:00.000Z",
  "service": "YourApp by MicroMind API",
  "version": "1.0.0"
}
```

#### Terminal 2: Start Frontend

```bash
cd client
npm run dev
```

**Expected output:**

```
VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.x:5173/
  ➜  press h + enter to show help
```

---

### Step 8: Access the Application

Open browser: **<http://localhost:5173>**

#### Login with Demo Credentials

**Admin User (OWNER of Acme Corporation, PRO plan):**

- Email: `admin@acme.com`
- Password: `admin123`

**Regular User (MEMBER of Acme Corporation):**

- Email: `user@acme.com`
- Password: `user123`

**Second organization (OWNER of Demo Labs, FREE plan):**

- Email: `jane@example.com`
- Password: `user123`

---

## ✅ Verification Checklist

After setup, verify these features work:

### Authentication

- [  ] Login with admin credentials
- [ ] Login with user credentials
- [ ] Logout redirects to login
- [ ] Protected routes require authentication

### Navigation

- [ ] Sidebar navigation works
- [ ] All 7 pages accessible
- [ ] Theme toggle (dark/light) works
- [ ] Language switcher works (5 languages)

### Pages

- [ ] Dashboard loads with KPIs
- [ ] Co-Pilots page accessible
- [ ] Documents Library page loads
- [ ] Dashboards page loads
- [ ] Report Bot page loads
- [ ] Reports Explorer loads
- [ ] Settings page loads

### Features

- [ ] User profile displays correctly
- [ ] Theme persists after refresh
- [ ] Language persists after refresh
- [ ] API health check responds

---

## 🔧 Troubleshooting

### Issue: Database Connection Failed

**Error:**

```
Error: P1001: Can't reach database server
```

**Solutions:**

1. Verify PostgreSQL is running:

   ```bash
   # macOS
   brew services list
   
   # Linux
   sudo systemctl status postgresql
   
   # Windows
   pg_ctl status
   ```

2. Check DATABASE_URL in `.env`:
   - Correct username/password?
   - Database exists?
   - Port 5432 open?

3. Test connection:

   ```bash
   psql -U postgres -d micromind_base
   ```

---

### Issue: Prisma Client Not Generated

**Error:**

```
Error: @prisma/client did not initialize yet
```

**Solution:**

```bash
cd server
npx prisma generate
```

---

### Issue: Port 3000 Already in Use

**Error:**

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

**Option A: Kill process**

```bash
# macOS/Linux
lsof -t -i:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Option B: Change port**
Edit `server/.env`:

```bash
PORT=3001
```

---

### Issue: Vite Port Already in Use

**Solution:**

```bash
# Press Ctrl+C and restart with different port
npm run dev -- --port 5174
```

---

### Issue: Module Not Found

**Error:**

```
Error: Cannot find module '@sdk'
```

**Solution:**

1. Verify Vite config has alias:

   ```javascript
   // client/vite.config.js
   resolve: {
     alias: {
       '@sdk': path.resolve(__dirname, './src/sdk')
     }
   }
   ```

2. Restart dev server

---

### Issue: Translations Not Loading

**Error:**
Console shows: `missingKey` warnings

**Solution:**

1. Verify translation files exist:

   ```bash
   ls client/src/locales/
   # Should show: en.json, ar.json, fr.json, de.json, sw.json
   ```

2. Check i18n config:

   ```javascript
   // client/src/i18n.js should import all files
   ```

---

## 🎓 Next Steps

After successful setup:

1. **Read [BRANDING.md](./BRANDING.md)** - Customize logos, colors, fonts
2. **Read [DEPLOYMENT.md](./DEPLOYMENT.md)** - Deploy to production
3. **Explore the code** - Understand the structure
4. **Add custom features** - Build your application!

---

## 📚 Useful Commands

### Root (folder root)

```bash
npm run setup               # Install server + client, prisma generate
npm run dev                 # Start server (:3000) + client (:5173) together
npm run db:setup            # migrate deploy + seed
npm run verify              # Six-check integrity gate (run after structural changes)
npm run lint                # Advisory ESLint
npm run release-check       # Fresh-copy install/build/boot gate
```

### Development

```bash
# Client
npm run dev                 # Start dev server
npm run build               # Build for production
npm run preview             # Preview production build

# Server
npm run dev                 # Start with nodemon
npm start                   # Start production server
```

### Database (from server/)

```bash
npx prisma studio           # Open Prisma Studio
npx prisma generate         # Generate Prisma Client
npx prisma migrate dev      # Create + run a new migration (development)
npx prisma migrate deploy   # Apply committed migrations (production-safe)
npx prisma migrate reset    # Reset database (⚠️ deletes data)
npm run prisma:seed         # Seed demo data (re-run-safe)
```

### Debugging

```bash
# View server logs
cd server
npm run dev

# View Prisma queries
# Add to server/.env:
DEBUG="prisma:query"
```

---

## 🆘 Getting Help

If you encounter issues:

1. Check this guide
2. Review error messages carefully
3. Check [README.md](./README.md)
4. Verify all prerequisites are installed
5. Ensure PostgreSQL is running

---

## ✅ Setup Complete

You're now ready to start building your SAAS application!

**Happy coding! 🚀**
