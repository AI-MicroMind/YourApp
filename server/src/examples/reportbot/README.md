# Report Bot — multi-agent reference (Credit Control)

> **Reference only — not wired into the build.** Shows how the generic Report Bot
> framework was used in the Credit Control app with 6 scoped agents + per-scope
> prompt libraries, plus the legacy hardcoded-Q&A endpoint. The template ships a
> single generic `general` scope; use this to add real agents.

## The shipped framework
- Backend: `server/src/controllers/aiController.js` (`sendE2BMessage`, `getE2BImage`) →
  `services/micromindService.js` + `config/micromind.js` (`resolveScope` → chatflow role).
- Frontend: `client/src/pages/ReportBotChat.jsx` (scope selector, modes, prompts,
  GFM tables, Excel export, localStorage sessions).
- i18n: `aiChat.*` (chrome) + `reportBot.*` (scopes + prompts) in all 5 locales.

## Add a report agent (the pattern these files show)

1. **Register the chatflow** in `server/src/config/micromind.js`:
   ```js
   const chatflows = {
     // ...existing
     sales_report: process.env.MICROMIND_CHATFLOW_SALES_REPORT,
   };
   const scopeMap = {
     sales: 'sales_report',   // frontend scope → chatflow role
   };
   ```
   Add `MICROMIND_CHATFLOW_SALES_REPORT=<uuid>` to `.env`.
2. **Add the scope** to `SCOPE_OPTIONS` in `client/src/pages/ReportBotChat.jsx`:
   ```js
   { value: 'sales', labelKey: 'reportBot.context.scopes.sales' },
   ```
3. **Add i18n** to all 5 locales: `reportBot.context.scopes.sales` and
   `reportBot.prompts.sales.{reports,conversation}.{a,b,c}`.

That's it — `sendE2BMessage` resolves `scope='sales'` → role `sales_report` →
the registered chatflow. Unmapped scopes fall back to the `default` chatflow.

## Files
- `scopes.example.js` — CC's 6-scope `SCOPE_OPTIONS`, `scopeMap`, and `chatflows`/env names.
- `reportBot.prompts.example.json` — the full credit-control `reportBot.*` prompt library.
- `aiController.legacy-qa.example.js` — the legacy `POST /api/v1/ai/chat` hardcoded
  visits/collections/team/risk Q&A (Prisma against `visitLog`/`customer`/`user`). Pure
  domain logic; replace with your own or rely on MicroMind chatflows instead.
