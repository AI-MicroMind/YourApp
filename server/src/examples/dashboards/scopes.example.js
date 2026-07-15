/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control dashboard agents. NOT wired.
 * Shows the 4 scoped dashboard generators + their config/micromind wiring.
 * ───────────────────────────────────────────────────────────────────────── */

// Frontend (components/analytics/DashboardForm.jsx) — SCOPE_OPTIONS:
const SCOPE_OPTIONS = [
    { value: 'strategist_dashboard', labelKey: 'dashboardsPage.form.scopes.visitsPlanning' },
    { value: 'controller_dashboard', labelKey: 'dashboardsPage.form.scopes.collections' },
    { value: 'ambassador_dashboard', labelKey: 'dashboardsPage.form.scopes.relationships' },
    { value: 'fieldops_dashboard', labelKey: 'dashboardsPage.form.scopes.fieldOps' },
];

// Backend (server/src/config/micromind.js) — chatflows registry. A dashboard's
// `scope` is the chatflow role directly (controller calls callChatflow({ role: scope })).
const chatflows = {
    strategist_dashboard: process.env.MICROMIND_CHATFLOW_STRATEGIST_DASHBOARD,
    controller_dashboard: process.env.MICROMIND_CHATFLOW_CONTROLLER_DASHBOARD,
    ambassador_dashboard: process.env.MICROMIND_CHATFLOW_AMBASSADOR_DASHBOARD,
    fieldops_dashboard: process.env.MICROMIND_CHATFLOW_FIELDOPS_DASHBOARD,
    // Optional shared executor agent (CC batch 3; not consumed by the shipped render path).
    dashboard_executor: process.env.MICROMIND_CHATFLOW_DASHBOARD_EXECUTOR,
};

module.exports = { SCOPE_OPTIONS, chatflows };
