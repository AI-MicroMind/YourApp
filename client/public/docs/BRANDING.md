# 🎨 Branding Customization Guide

This guide explains how to customize the **YourApp by MicroMind** with your own branding, including your app identity, logos, colors, fonts, and theme preferences.

---

## 📋 Table of Contents

1. [The Branding Config — Start Here](#1-the-branding-config--start-here)
2. [Changing Logos](#2-changing-logos)
3. [Updating Color Scheme](#3-updating-color-scheme)
4. [Customizing Typography](#4-customizing-typography)
5. [Application Name & Metadata](#5-application-name--metadata)
6. [Favicon & Browser Tab](#6-favicon--browser-tab)
7. [Quick Checklist](#7-quick-checklist)

---

## 1. The Branding Config — Start Here

**File:** `client/src/config/branding.js` — the **single source of truth** for app identity and contacts.

Everything user-facing that identifies YOUR company lives here. The sidebar brand, auth-page headers (Login/Signup/etc.), the loading screen, and the Campus page contact cards all **read from this file** — you don't edit those components.

```js
export const branding = {
    appName: 'YourApp',          // set automatically by `node scripts/init-app.js`
    tagline: 'Business Suite',
    logoPath: '/assets/logo.png',

    // Contact block (Campus page). Empty string hides the row.
    supportEmail: '',
    websiteUrl: '',
    websiteLabel: '',
    communityUrl: '',            // e.g. your Discord/Slack invite link

    // Social links (Campus page). Empty string shows "coming soon".
    socials: { linkedin: '', facebook: '', youtube: '', x: '' },
};
```

> ⚠️ **Do not hardcode contact info anywhere else.** The hygiene step of
> `npm run verify` fails if emails/URLs are hardcoded outside `branding.js`.

`node scripts/init-app.js --name "My App"` sets `appName` for you when you start a new app; the contact fields are yours to complete.

---

## 2. Changing Logos

### 📍 One Config, One File

The sidebar, auth pages, loading screen, and Campus page all render the logo from `branding.logoPath` (default `/assets/logo.png`). To change your logo:

1. Drop your logo at `client/public/assets/logo.png` (or another path)
2. If you used a different path/name, update `logoPath` in `client/src/config/branding.js`

**Logo Requirements:**

- **Format:** PNG or SVG
- **Size:** 40x40px (or square aspect ratio)
- **Background:** Transparent recommended

---

#### Email/Print Headers (Future Use)

When you add email templates or PDF reports, use:

```jsx
<img src="/assets/logo-full.png" alt="Company Logo" />
```

---

### 📁 Recommended Logo Files

Create these logo variations:

```
client/public/assets/
├── logo.png              # Square logo (40x40) - Sidebar
├── logo-full.png         # Full logo with text - Login/Headers  
├── logo-white.png        # White version for dark backgrounds
└── logo-icon.svg         # Icon-only SVG version
```

---

## 3. Updating Color Scheme

### 🎨 Theme Color Variables

**File:** `client/src/sdk/styles/theme.css` — the **single source** of CSS tokens (all 7 built-in palettes included). It is imported by `main.jsx` **before** `index.css`; do not define theme variables anywhere else (the hygiene step of `npm run verify` fails otherwise).

Theming runs on **two independent attributes** on `<html>` (owned by `client/src/contexts/ThemeContext.jsx`):

| Attribute | Meaning | Values |
|-----------|---------|--------|
| `data-theme` | Mode (day/night) | `dark` (default) \| `light` |
| `data-palette` | Brand family | `gold` (default) \| `sapphire` \| `graphite` \| `teal` \| `coral` \| `violet` \| `mint` |

**Executive Gold IS the base:** the two base blocks in `theme.css` double as the `gold` palette — **Dark = Executive Gold** and **Light = gold-on-ivory** (deep gold + warm stone). Every other palette is a pair of `[data-theme="dark|light"][data-palette="<id>"]` override blocks placed **below** the base blocks (equal specificity — order matters).

**Current Executive Gold Theme (dark base block):**

```css
:root,
[data-theme="dark"] {
  /* Brand ramp */
  --primary: #E0AA3E;          /* Executive Gold */
  --primary-light: #F5C451;    /* Gradient companion + solid hover */
  --primary-bright: #FFD700;   /* Brightest gradient stop */
  --on-primary: #000000;       /* Text/icon ON a --primary background */
  --primary-rgb: 224, 170, 62; /* rgba(var(--primary-rgb), α) tints */

  /* Backgrounds */
  --bg-page: #0F0F0F;
  --bg-surface: #1C1C1C;
  --bg-card: #1C1C1C;
  --bg-hover: #262626;
  --bg-sidebar: var(--bg-page);

  /* Text */
  --text-main: #F2F3EC;        /* aliased as --text-primary */
  --text-muted: #888888;

  /* Borders & semantic */
  --border: #333333;
  --success-color: #10B981;
  --warning-color: #F59E0B;
  --danger-color: #EF4444;
  --info-color: #3B82F6;
}
```

---

### 🔄 Change to Your Brand Colors

Three supported paths, from cheapest to most custom:

1. **Pick a built-in palette** — set `DEFAULT_PALETTE` in `client/src/config/themes.js` (see the **Built-in Palettes** table below). Users can still switch palettes in **Settings → Appearance**.
2. **Add your own palette** — follow the **Add Your Own Palette** recipe below; the base blocks stay untouched.
3. **Edit the base (gold) blocks directly** — change the **brand ramp** in both base blocks of `theme.css`; every SDK component and page follows automatically.

**Example for path 3: Blue Tech Theme (dark block)**

```css
:root,
[data-theme="dark"] {
  --primary: #3B82F6;           /* Your brand blue */
  --primary-light: #60A5FA;
  --primary-bright: #93C5FD;
  --on-primary: #FFFFFF;        /* white text reads better on blue */
  --primary-rgb: 59, 130, 246;

  /* Keep backgrounds or tint them */
  --bg-page: #0F1419;
  --bg-surface: #1A202C;
  --bg-hover: #2D3748;
  --border: #2D3748;
}
```

---

### 🌞 Light Mode Colors (gold-on-ivory)

The light base block is **gold-on-ivory** — the same brand as dark mode, adapted for white surfaces. **Update the `[data-theme="light"]` block** in the same file:

```css
[data-theme="light"] {
  /* Backgrounds (warm ivory) */
  --bg-page: #FAF7F0;
  --bg-surface: #FFFFFF;
  --bg-card: #FFFFFF;
  --bg-input: #F5F0E6;
  --bg-hover: #F5F0E6;

  /* Brand ramp (deep gold — readable on white) */
  --primary: #A16207;
  --primary-light: #854D0E;
  --primary-bright: #CA8A04;
  --primary-disabled: #C5A05C;
  --on-primary: #FFFFFF;
  --primary-rgb: 161, 98, 7;

  /* Text & border (warm stone) */
  --text-main: #1C1917;
  --text-secondary: #44403C;
  --text-muted: #7A7368;
  --border: #E7E0D2;

  /* Accent (teal — gold is the primary) */
  --accent-color: #0F766E;
}
```

> ℹ️ The pre-1.3.0 teal light theme is preserved **verbatim** as the `teal` palette's light variant. Users with a stored `theme=light` preference and no stored palette are auto-migrated to `teal` — identical look.

---

### 🗂️ Built-in Palettes

7 palettes ship in `theme.css`, each defining both modes. Users pick one in **Settings → Appearance** (the sidebar day/night button only flips the mode within the active palette); builders set the app default via `DEFAULT_PALETTE` in `client/src/config/themes.js`.

| Id | Name | Category | Primary (dark / light) | Use case |
|----|------|----------|------------------------|----------|
| `gold` | Executive Gold *(default)* | B2B | `#E0AA3E` / `#A16207` | Consulting, finance, executive tools |
| `sapphire` | Corporate Sapphire | B2B | `#5B9BFF` / `#2563EB` | Enterprise, fintech, IT |
| `graphite` | Graphite | B2B | `#7B86E2` / `#5A65C9` | Developer tools, minimal SaaS |
| `teal` | Operatives Teal | B2B | `#22D3EE` / `#0891B2` | Operations, logistics, field teams |
| `coral` | Coral Sunset | B2C | `#FF7A64` / `#F4573F` | Commerce, lifestyle, social |
| `violet` | Violet Pop | B2C | `#A78BFA` / `#7C3AED` | Creators, media, entertainment |
| `mint` | Mint Fresh | B2C | `#34D399` / `#059669` | Health, wellness, fitness |

Every palette defines a **16-token contract** per mode:

```
--bg-page --bg-surface --bg-card --bg-input --bg-hover --bg-sidebar
--primary --primary-light --primary-bright --primary-disabled
--on-primary --primary-rgb --text-main --text-muted --border --accent-color
```

Status colors, decorative accents, typography, spacing, and z-index stay mode-level in the base blocks (palettes inherit them). B2C palettes (`coral`/`violet`/`mint`) additionally soften the shape tokens: `--radius-sm/md/lg` become 8/12/16px, plus soft shadows.

---

### ➕ Add Your Own Palette

1. In `client/src/sdk/styles/theme.css`, copy an existing `[data-theme="dark"][data-palette="x"]` + `[data-theme="light"][data-palette="x"]` block pair, rename the id, and adjust the 16 tokens. Keep palette blocks **below** the base blocks — order matters (equal specificity).
2. Register the id in `client/src/config/themes.js` (keep ids as **literal strings** — the hygiene check regex-parses this file).
3. Add the name/description i18n keys (`settings.appearance.palettes.<id>` + `settings.appearance.paletteDesc.<id>`) to **all 5 locale files**.
4. Run `npm run verify` — the theme palette contract check catches anything missing.

---

### 🎯 Where Colors Are Used

| Variable | Usage |
|----------|-------|
| `--primary` | Buttons, links, active states, accents |
| `--primary-light` | Hover states / gradient companion |
| `--on-primary` | Text/icon color ON a primary background |
| `--bg-page` | Page background |
| `--bg-surface` / `--bg-card` | Cards, panels, modals |
| `--bg-sidebar` | Sidebar chrome |
| `--bg-hover` | Hover background for rows/items |
| `--text-primary` (alias of `--text-main`) | Main text color |
| `--text-secondary` / `--text-muted` | Labels, subtitles, placeholders |
| `--border` | Borders, dividers |
| `--success-color` | Success messages, positive actions |
| `--warning-color` | Warnings, pending states |
| `--danger-color` | Errors, destructive actions |
| `--info-color` | Info messages, neutral alerts |
| `--radius-sm/md/lg`, `--overlay`, `--z-modal`… | Radii, overlays, layering (see theme.css) |

---

## 4. Customizing Typography

### 🔤 Font Family

**File:** `client/src/sdk/styles/theme.css` (the font tokens) + `client/src/index.css` (the `@import` of the font)

**Current Fonts:**

```css
--font-family: 'Inter', system-ui, Avenir, Helvetica, Arial, sans-serif;  /* body */
--heading-font: 'Outfit', sans-serif;                                     /* headings */
--font-mono: 'Fira Code', 'Courier New', monospace;                       /* code */
```

**Change to Your Font:**

```css
/* 1. Import your Google Font in client/src/index.css */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');

/* 2. Update the tokens in client/src/sdk/styles/theme.css */
--font-family: 'Poppins', system-ui, sans-serif;
--heading-font: 'Poppins', sans-serif;
```

Always use `var(--heading-font)` for headings and `var(--font-family)` for body text.

---

### 🌗 Default Theme (Mode & Palette)

Two attributes on `<html>` control the look: `data-theme` = mode (dark is the default — `:root` carries the dark tokens) and `data-palette` = brand family (default set by `DEFAULT_PALETTE` in `client/src/config/themes.js`).

**In localStorage:**
Users' preferences persist under the keys `theme` (mode) and `palette`. The mode flips via the Settings toggle or the sidebar day/night button; the palette is chosen in **Settings → Appearance**. A pre-paint script in `client/index.html` applies both attributes before first paint (no flash).

---

## 5. Application Name & Metadata

### 📝 Browser Tab Title

`node scripts/init-app.js --name "My App"` sets this for you. To adjust manually:

**File:** `client/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  
  <!-- UPDATE THESE -->
  <title>Your Application Name</title>
  <meta name="description" content="Your application description" />
</head>
```

---

### 🏷️ Application Name in Code

**File:** `client/src/config/branding.js` — the sidebar, auth pages, and loading screen all read from it (set automatically by `init-app.js`):

```js
export const branding = {
  appName: 'Your Product',
  tagline: 'Your Tagline',
  // ...
};
```

**File:** `server/src/index.js` (boot banner + health text — also handled by `init-app.js`):

```javascript
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Your Application API',  // Update here if needed
    version: '1.0.0'
  });
});
```

---

## 6. Favicon & Browser Tab

### 🎯 Favicon Files

**Location:** `client/public/`

**Files to Replace:**

```
client/public/
├── favicon.ico           # 32x32 ICO
├── favicon.svg           # SVG version (recommended)
├── apple-touch-icon.png  # 180x180 for iOS
└── favicon-16x16.png     # Optional 16x16
└── favicon-32x32.png     # Optional 32x32
```

---

### 📱 PWA Icons (Optional)

If you want Progressive Web App support:

**File:** `client/public/manifest.json`

```json
{
  "name": "Your Application",
  "short_name": "YourApp",
  "icons": [
    {
      "src": "/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "theme_color": "#3B82F6",
  "background_color": "#0F0F0F",
  "display": "standalone"
}
```

**Link in `index.html`:**

```html
<link rel="manifest" href="/manifest.json" />
```

---

## 7. Quick Checklist

### ✅ Branding Checklist

- [ ] **Run `node scripts/init-app.js --name "My App"`** (sets appName, title, banner)
- [ ] **Fill in contacts & socials** in `client/src/config/branding.js`
- [ ] **Replace logos** in `client/public/assets/` (and `logoPath` if renamed)
- [ ] **Pick a built-in palette** (set `DEFAULT_PALETTE` in `client/src/config/themes.js`) or add your own palette blocks in `client/src/sdk/styles/theme.css`
- [ ] **Verify application name** in `client/index.html`
- [ ] **Replace favicon** in `client/public/`
- [ ] **Customize fonts** (optional) — tokens in `theme.css`, `@import` in `index.css`
- [ ] **Test both dark and light modes**
- [ ] **Run `npm run verify`** — hygiene check confirms no stray contacts/tokens/hex colors

---

## 🎨 The 7 Shipped Palettes

No hypothetical examples needed — these are real palettes in `theme.css`. Switch instantly in **Settings → Appearance**, or make one the default via `DEFAULT_PALETTE` in `client/src/config/themes.js`:

### Business (B2B)

- **`gold` — Executive Gold** *(default)*: `#E0AA3E` dark / `#A16207` light — consulting, finance, executive tools
- **`sapphire` — Corporate Sapphire**: `#5B9BFF` / `#2563EB` — enterprise, fintech, IT
- **`graphite` — Graphite**: `#7B86E2` / `#5A65C9` — developer tools, minimal SaaS
- **`teal` — Operatives Teal**: `#22D3EE` / `#0891B2` — operations, logistics, field teams

### Consumer (B2C — rounder radii + soft shadows)

- **`coral` — Coral Sunset**: `#FF7A64` / `#F4573F` — commerce, lifestyle, social
- **`violet` — Violet Pop**: `#A78BFA` / `#7C3AED` — creators, media, entertainment
- **`mint` — Mint Fresh**: `#34D399` / `#059669` — health, wellness, fitness

---

## 🧪 Testing Your Branding

1. **Start dev server:**

   ```bash
   cd client
   npm run dev
   ```

2. **Check all pages:**
   - Login screen
   - Dashboard
   - Sidebar
   - All navigation items

3. **Test both modes (and your palette):**
   - Toggle dark/light mode via Settings or the sidebar day/night button
   - Switch palettes in Settings → Appearance (applies instantly)
   - Verify colors look good in both modes

4. **Check responsiveness:**
   - Desktop view
   - Tablet view
   - Mobile view

5. **Verify favicons:**
   - Check browser tab icon
   - Check bookmarks icon

---

## 📸 Screenshots for Reference

After customizing, take screenshots of:

- Login page
- Dashboard (both dark/light)
- Sidebar expanded
- Modal dialogs
- Settings page

---

## 🎉 You're Done

Your YourApp by MicroMind is now branded with your company's identity!

**Need help?** Review the main [README.md](./README.md) or [SETUP.md](./SETUP.md).
