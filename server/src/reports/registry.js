/**
 * Report registry — the server side of the Reports Explorer.
 *
 * Reports are pure DB queries (no AI). Each entry maps a reportId to an async
 * handler that returns the rows the frontend table renders:
 *
 *   handler({ params, organizationId }) → { data: [...], details?: [...], columns?: [...] }
 *     - params         : the report's query-string parameters (req.query)
 *     - organizationId : the caller's org — ALWAYS scope your queries by it
 *     - data           : summary rows (required)
 *     - details        : optional per-row detail (enables the "Detailed View" toggle)
 *     - columns        : optional explicit column order (else inferred from data[0])
 *
 * The client report DEFINITIONS live in `client/src/components/ReportsExplorer.jsx`
 * (`availableReports`); the handlers below must stay in sync with them by `id`.
 *
 * A full credit-control reference (13 reports) lives in server/src/examples/reports/.
 */

const { getPrisma } = require('../sdk/database/client');
const prisma = getPrisma();

const REPORT_REGISTRY = {
    // EXAMPLE — counts the org's documents by file type. Demonstrates a tenant-scoped,
    // pure-Prisma report end-to-end. Replace/extend with your own domain reports.
    documents_by_type: {
        handler: async ({ organizationId }) => {
            const grouped = await prisma.document.groupBy({
                by: ['fileType'],
                where: { organizationId },
                _count: { _all: true },
                orderBy: { _count: { fileType: 'desc' } },
            });
            const data = grouped.map((g) => ({ type: g.fileType || 'Unknown', count: g._count._all }));
            return { data, columns: ['type', 'count'] };
        },
    },
};

module.exports = { REPORT_REGISTRY };
