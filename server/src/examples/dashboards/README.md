# Dashboards — multi-agent reference (Credit Control)

> **Reference only — not wired into the build.** Shows how the generic AI dashboard
> builder was used in the Credit Control app with 4 scoped dashboard agents and
> seeded built-in dashboards. The template ships a generic single `default` scope and
> no built-ins. Use this to add real dashboard agents.

## The shipped framework
- Backend: `server/src/controllers/dashboardController.js` + `routes/dashboards.js`
  (CRUD + `/:id/cards` generate via `micromind.callChatflow({ role: dashboard.scope })`
  + `/:id/render` execute SQL **read-only** via the SDK `validateSQLQuery` guard).
- Frontend: `client/src/pages/{DashboardsPage,DashboardDetailPage}.jsx`,
  `components/analytics/{DashboardForm,DashboardCard,SmartChart}.jsx`.
- Reuses `config/micromind.js` + `services/micromindService.js`.

## Add a dashboard agent

1. **Register the chatflow** in `server/src/config/micromind.js`:
   ```js
   const chatflows = { /* ... */ sales_dashboard: process.env.MICROMIND_CHATFLOW_SALES_DASHBOARD };
   const scopeMap  = { /* ... */ sales: 'sales_dashboard' };
   ```
   Add `MICROMIND_CHATFLOW_SALES_DASHBOARD=<uuid>` to `.env`. (A dashboard's `scope`
   is the chatflow role directly; the controller calls `callChatflow({ role: scope })`.)
2. **Add the scope** to `SCOPE_OPTIONS` in `client/src/components/analytics/DashboardForm.jsx`
   and add `dashboardsPage.form.scope*` labels to all 5 locales.
3. The chatflow's job: turn the user's question into a single **read-only SELECT**
   that is scoped by `organizationId` (the render guard rejects anything else).

## Built-in dashboards
`built_in_dashboards.sql` shows CC's pattern: seed `isBuiltIn=true` dashboards
(shared, locked from edit/delete). The template keeps the `isBuiltIn` column and the
`GET /built-in/:role` endpoint but ships no seeds. Adapt the SQL to your org model
(the template's dashboards carry `organizationId`).

## Files
- `scopes.example.js` — CC's 4-agent `VALID_DASHBOARD_SCOPES` + `scopeMap` + `chatflows`/env names.
- `built_in_dashboards.sql` — CC built-in dashboard seed (user-level; adapt to org).
