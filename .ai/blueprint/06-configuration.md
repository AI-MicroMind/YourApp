---
status: empty
updated: 2026-07-14
---

# Stage 06 — Configuration

The app's identity and platform settings. This stage RECORDS decisions — applying
them to the config files is a build action, done separately and verified with
`npm run verify`.

## Identity

Maps to `client/src/config/branding.js` (a fresh copy gets its app name from
`node scripts/init-app.js`; contacts are always filled by hand).

- **App name:**
- **Tagline:**
- **Support email:**
- **Website URL / label:**
- **Community link:**
- **Socials (linkedin / facebook / youtube / x):**

## Palette

Maps to `DEFAULT_PALETTE` in `client/src/config/themes.js`. Built-in palettes:
`gold` (default), `sapphire`, `graphite`, `teal` (B2B) · `coral`, `violet`, `mint`
(B2C — rounder, softer). Users can still switch palettes in Settings.

- **Default palette:** gold
- **Rationale:**

*Example (replace): Default palette: mint — Rationale: wellness-sector B2C audience; calm, fresh, consumer-friendly.*

## Locales

All 5 locales (`en, ar, fr, de, sw`) always ship — the i18n check enforces full key
parity, so none can be dropped. Record the customer-facing priority here.

- **Primary locale:** en
- **Also important:**

## Plans

Maps to `server/src/config/planConfig.js` (source of truth for `FREE / STARTER /
PRO / ENTERPRISE` names, prices, limits, features; `-1` = unlimited).

<!-- Record intended changes vs the template defaults, e.g. "PRO: $49/mo, dashboards
     limit 20; ENTERPRISE: custom pricing". Write "Keep template defaults" if so. -->

## Auth policy notes

<!-- Template default: email+password with JWT sessions, unified password policy
     (min 8 chars, upper + lower + number), optional TOTP 2FA, org invitations.
     Record deviations or product decisions (e.g. invite-only signup). -->

## Agent instructions (keep this section — do not delete)

- **Goal:** record the identity and platform configuration the app should launch
  with, in one reviewable place.
- **How to fill it:** interview the owner — at most 6 questions, in the owner's
  language. For the palette, recommend from the stage-01 audience (B2B vs B2C) and
  sector. Write the file in English. Replace the inline example; keep this section
  verbatim.
- **Record, don't apply:** this stage never edits `branding.js`, `themes.js`,
  `planConfig.js`, or `.env` files. Applying these decisions is a build action.
- **Reconcile, don't clobber:** if `app.meta.json` exists in the repo root
  (init-app has run) or the config files already differ from template defaults,
  READ the current values first and record them here as the baseline — never
  assume the template defaults still stand.
- **Complete means:** app name + tagline recorded (contact fields may be "TBD");
  a default palette chosen with a one-line rationale; primary locale set; the Plans
  section states either concrete changes or "Keep template defaults"; auth notes
  reviewed (even if "Template defaults").
- **When done:** set `status: draft`, bump `updated:`. Flip to `approved` only on the
  owner's explicit approval.
- **Depends on:** stages 01 and 03 (approved) — audience and goal drive palette and
  plan choices.
- **Boundaries:** write only inside `.ai/blueprint/`; never read or write `_internal/`.
