# Reports Explorer — reference (Credit Control)

> **Reference only — not wired into the build.** Shows the credit-control report
> set the generic Reports Explorer was built from. Reports are **pure DB queries —
> no AI/MicroMind**. The template ships one generic example (`documents_by_type`);
> use this to add your own.

## The shipped framework
- Backend: `server/src/reports/registry.js` — `REPORT_REGISTRY[id].handler({ params, organizationId })`
  → `{ data, details?, columns? }`. Run via `GET /api/app/reports/:reportId` (routes/app.js).
- Frontend: `client/src/components/ReportsExplorer.jsx` — `availableReports` definitions,
  parameter form, summary/detail table, BOM CSV export, localStorage run history.

## Add a report (two halves, kept in sync by `id`)

1. **Server handler** in `server/src/reports/registry.js`:
   ```js
   sales_by_month: {
     handler: async ({ params, organizationId }) => {
       const rows = await prisma.$queryRaw`
         SELECT to_char("createdAt", 'YYYY-MM') AS month, COUNT(*)::int AS orders
         FROM "orders" WHERE "organizationId" = ${organizationId}
         GROUP BY 1 ORDER BY 1`;
       return { data: rows, columns: ['month', 'orders'] };
     },
   },
   ```
   **Always scope by `organizationId`.** Return `details` to enable the Detailed View toggle.
2. **Client definition** in `availableReports` (ReportsExplorer.jsx):
   ```js
   { id: 'sales_by_month', name: 'Sales by Month',
     parameters: [{ name: 'startDate', label: 'Start Date', type: 'date', required: true }] }
   ```
   (Use `nameKey`/`descriptionKey` + i18n for user-visible text.)

## Parameter UX
- Param types: `date`, `text`, `number`, `select` (with `options`), `checkbox`.
- If a report has `period` + `startDate` + `endDate` and the user picks `period = day`,
  the runner auto-sets `endDate = startDate`, hides End Date, and relabels Start Date → "Date".

## Files
- `reports.definitions.example.js` — CC's 13 `availableReports` definitions.
- `reportHandlers.example.js` — two representative CC handlers (visits-summary, collector-performance)
  as Prisma against CC tables. Note: CC reports are single-tenant; add `organizationId` scoping for the template.
- CC also captured a per-visit financial snapshot (`VisitFinancialSnapshot`) for point-in-time
  before/after figures — an optional advanced pattern, not needed for basic reports.
