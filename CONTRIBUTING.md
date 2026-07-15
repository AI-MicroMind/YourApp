# Contributing to YourApp by MicroMind

Thank you for your interest in contributing! This guide will help you get started.

---

## 🏗️ Development Setup

The template is distributed as a **folder copy** — there is no public git repository. To work on template improvements:

1. **Copy** the template folder to a fresh working directory (keep it pristine — do **not** run `init-app.js` on a copy you intend to contribute from; that script strips template-internal files)

2. **Install dependencies** (from the folder root):

   ```bash
   npm run setup
   ```

3. **Set up environment:** Copy `server/.env.example` to `server/.env` and configure `DATABASE_URL` and a 32+ character `JWT_SECRET`

4. **Initialize the database:**

   ```bash
   npm run db:setup
   ```

5. **Run the app** (server :3000 + client :5173 together):

   ```bash
   npm run dev
   ```

---

## 📋 How to Contribute

### Reporting Bugs

- Report on [Discord](https://discord.gg/aimicromind) or to the MicroMind support email
- Include steps to reproduce, expected vs actual behavior
- Include browser/Node.js/OS version info and the template version from `template.manifest.json` (or `app.meta.json` in an initialized app)

### Suggesting Features

- Raise it on [Discord](https://discord.gg/aimicromind) first
- Explain the use case and why it belongs in the base template
- Feature requests that are app-specific (not template-generic) may be declined

### Submitting Changes

1. Make your changes in your working copy following the code style guidelines below
2. Test your changes:

   ```bash
   npm run verify               # Six-check integrity gate — must exit 0
   npm run release-check        # Fresh-copy install/build/boot gate
   cd client && npm run build   # Verify production build
   ```

3. If you edited root documentation, run `npm run sync-docs` so `client/public/docs/` stays in sync
4. Share the change set (patch/zip + a clear description) with the MicroMind team via Discord or the support email

---

## 🎨 Code Style

### Frontend (React/JSX)

- Use **functional components** with hooks
- Import SDK components from `@sdk`:

  ```jsx
  import { MMButton, MMCard } from '@sdk';
  ```

- Follow the **Executive Gold** design system — use CSS variables from `theme.css`
- Add translations for all user-facing text in all 5 locale files (`en`, `ar`, `fr`, `de`, `sw`)
- Use `useTranslation()` hook for all strings

### Backend (Node.js/Express)

- Use **async/await** (no callbacks)
- Follow existing route patterns in `server/src/routes/`
- Use Prisma for all database operations
- Add proper error handling with try/catch

### CSS

- Use vanilla CSS (no Tailwind utility classes in components)
- Reference theme variables: `var(--primary)`, `var(--bg-card)`, etc.
- Prefix component-specific classes with the component name (e.g., `.docs-sidebar-link`)

### File Naming

- React components: `PascalCase.jsx` (e.g., `MyComponent.jsx`)
- CSS files: Match component name (e.g., `MyComponent.css`)
- Server routes: `camelCase.js` (e.g., `userRoutes.js`)
- Documentation: `UPPER_SNAKE_CASE.md` (e.g., `QUICK_START.md`)

---

## 📂 What Belongs in the Base Template

**✅ Do contribute:**

- Bug fixes
- SDK component improvements or new components
- i18n improvements (new languages, translation fixes)
- Documentation improvements
- Performance optimizations
- Accessibility improvements
- Security fixes

**❌ Don't contribute:**

- App-specific business logic
- Features that only apply to one type of MicroApp
- Changes to the AI constitution that alter coding standards without discussion
- New npm dependencies without prior discussion

---

## 🔍 Submission Checklist

Before submitting, verify:

- [ ] App starts without console errors (both client and server)
- [ ] `npm run verify` exits 0 (preflight, template integrity, i18n, .env.example completeness, hygiene, docs sync)
- [ ] `npm run build` succeeds in the client directory
- [ ] All 5 locale files are updated if you added user-facing text
- [ ] RTL layout is not broken (test with Arabic locale)
- [ ] No hardcoded strings — all text uses `t('key')` translation
- [ ] No secrets or credentials in the code
- [ ] New environment variables are documented in `server/.env.example`
- [ ] CSS follows the Executive Gold design system (tokens from `client/src/sdk/styles/theme.css` only)

---

## 📜 License

By contributing, you agree that your contributions will be licensed under the **Apache License 2.0**.

---

## 💬 Questions?

- 💬 **[Discord](https://discord.gg/aimicromind)** — Chat with the team, ask questions

Thank you for helping improve MicroMind! 🚀
