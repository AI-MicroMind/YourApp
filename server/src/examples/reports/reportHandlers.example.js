/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control report handlers. NOT wired.
 * Two representative examples of the server side (registry handlers). They query
 * CC Prisma models (visitLog, task, user) that don't exist in the template and are
 * single-tenant — add `organizationId` scoping when adapting to the template.
 * Copy the pattern into server/src/reports/registry.js.
 * ───────────────────────────────────────────────────────────────────────── */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /reports/visits-summary — visits grouped by period (+ per-visit details).
async function visitsSummary({ params }) {
    const { startDate, endDate, collectorId } = params;
    const where = { logTimestamp: { gte: new Date(startDate), lte: new Date(endDate) } };
    if (collectorId) where.task = { assignedToUserId: collectorId };

    const visits = await prisma.visitLog.findMany({
        where,
        include: { task: { include: { assignedTo: true, customer: true } } },
        orderBy: { logTimestamp: 'desc' },
    });

    // Summary: count per day.
    const byDay = {};
    for (const v of visits) {
        const day = v.logTimestamp.toISOString().split('T')[0];
        byDay[day] = (byDay[day] || 0) + 1;
    }
    const data = Object.entries(byDay).map(([period, visit_count]) => ({ period, visit_count }));

    // Details: per-visit rows.
    const details = visits.map(v => ({
        visit_date: v.logTimestamp,
        collector: v.task?.assignedTo?.displayName || '—',
        customer: v.task?.customer?.name || '—',
        outcome_status: v.outcomeStatus,
        collected_amount: v.collectedAmount,
        visit_notes: (v.visitNotes || '').replace(/[\r\n]+/g, ' '),
    }));

    return { data, columns: ['period', 'visit_count'], details };
}

// GET /reports/collector-performance — per-collector scorecard.
async function collectorPerformance({ params }) {
    const { startDate, endDate } = params;
    const visits = await prisma.visitLog.findMany({
        where: { logTimestamp: { gte: new Date(startDate), lte: new Date(endDate) } },
        include: { task: { include: { assignedTo: true } } },
    });

    const byCollector = {};
    for (const v of visits) {
        const name = v.task?.assignedTo?.displayName || 'Unknown';
        const s = (byCollector[name] = byCollector[name] || { collector: name, total_visits: 0, total_collected: 0, success: 0 });
        s.total_visits += 1;
        s.total_collected += Number(v.collectedAmount || 0);
        if (v.outcomeStatus === 'SUCCESS_PAYMENT' || v.outcomeStatus === 'SUCCESS_PTP') s.success += 1;
    }
    const data = Object.values(byCollector).map(s => ({
        ...s,
        success_rate: s.total_visits ? Math.round((s.success / s.total_visits) * 100) : 0,
        avg_per_visit: s.total_visits ? +(s.total_collected / s.total_visits).toFixed(2) : 0,
    }));

    return { data, columns: ['collector', 'total_visits', 'total_collected', 'success_rate', 'avg_per_visit'] };
}

module.exports = { visitsSummary, collectorPerformance };
