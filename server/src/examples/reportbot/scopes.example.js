/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control Report Bot scopes/agents. NOT wired.
 * Shows the 6-agent setup: frontend SCOPE_OPTIONS + backend scopeMap + chatflows.
 * ───────────────────────────────────────────────────────────────────────── */

// Frontend (client/src/pages/ReportBotChat.jsx) — SCOPE_OPTIONS:
const SCOPE_OPTIONS = [
    { value: 'visits_planning', labelKey: 'reportBot.context.scopes.visitsPlanning' },
    { value: 'collections', labelKey: 'reportBot.context.scopes.collections' },
    { value: 'relationships', labelKey: 'reportBot.context.scopes.relationships' },
    { value: 'collector_performance', labelKey: 'reportBot.context.scopes.collectorPerformance' },
    { value: 'visits_audit', labelKey: 'reportBot.context.scopes.visitsAudit' },
    { value: 'customer_account', labelKey: 'reportBot.context.scopes.customerAccount' },
];

// Backend (server/src/config/micromind.js) — scope → role and role → chatflow:
const scopeMap = {
    visits_planning: 'strategist_report',
    collections: 'controller_report',
    relationships: 'ambassador_report',
    collector_performance: 'coach_report',
    visits_audit: 'auditor_report',
    customer_account: 'account_report',
};

const chatflows = {
    strategist_report: process.env.MICROMIND_CHATFLOW_STRATEGIST_REPORT,
    controller_report: process.env.MICROMIND_CHATFLOW_CONTROLLER_REPORT,
    ambassador_report: process.env.MICROMIND_CHATFLOW_AMBASSADOR_REPORT,
    coach_report: process.env.MICROMIND_CHATFLOW_COACH_REPORT,
    auditor_report: process.env.MICROMIND_CHATFLOW_AUDITOR_REPORT,
    account_report: process.env.MICROMIND_CHATFLOW_ACCOUNT_REPORT,
};

module.exports = { SCOPE_OPTIONS, scopeMap, chatflows };
