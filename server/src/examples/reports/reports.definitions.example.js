/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control report definitions (client `availableReports`).
 * NOT wired. The 13 reports the CC Reports Explorer shipped. Each `id` has a
 * matching server handler (see reportHandlers.example.js + the CC managerController).
 * ───────────────────────────────────────────────────────────────────────── */

const availableReports = [
    { id: 'visits_summary', name: 'Number of Visits per Day/Week/Month', description: 'Visit statistics per person or division-wide.', parameters: [
        { name: 'period', label: 'Period', type: 'select', options: ['day', 'week', 'month'], required: true },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'collectorId', label: 'Collector (Optional)', type: 'text', required: false },
    ] },
    { id: 'successful_collections', name: 'Number of Successful Collections', description: 'Count of successful collection activities.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'collectorId', label: 'Collector (Optional)', type: 'text', required: false },
    ] },
    { id: 'collection_values', name: 'Value of Successful Collections vs Non-Due vs Overdue', description: 'Financial breakdown per day, month, or YTD.', parameters: [
        { name: 'period', label: 'Period', type: 'select', options: ['day', 'month', 'ytd'], required: true },
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
    ] },
    { id: 'customer_onboarding', name: 'Number of Customers Onboarded / Validated', description: 'Onboarding and validation activity.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'status', label: 'Status', type: 'select', options: ['onboarded', 'validated', 'all'], required: true },
    ] },
    { id: 'reconciliations', name: 'Number of Successful Reconciliations Done', description: 'Reconciliation completion statistics.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'collectorId', label: 'Collector (Optional)', type: 'text', required: false },
    ] },
    { id: 'non_reconciling_balances', name: 'Number of Non-Reconciling Balances', description: 'Accounts with reconciliation issues.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'minAmount', label: 'Minimum Amount (Optional)', type: 'number', required: false },
    ] },
    { id: 'visits_with_subtasks', name: 'Visit Details with Subtasks', description: 'Visits with associated subtasks, outcomes, and notes.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'collectorId', label: 'Collector (Optional)', type: 'text', required: false },
        { name: 'subtaskStatus', label: 'Subtask Status', type: 'select', options: ['all', 'completed', 'pending', 'blocked'], required: false },
        { name: 'includeNoSubtasks', label: 'Include Visits Without Subtasks', type: 'checkbox', required: false },
    ] },
    { id: 'collector_performance', name: 'Collector Performance Scorecard', description: 'Visits, success rate, cash, PTP, average per visit.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
    ] },
    { id: 'ptp_follow_up', name: 'PTP Follow-Up Tracking', description: 'Promise-to-Pay commitments — upcoming, overdue, pending.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'status', label: 'PTP Status', type: 'select', options: ['all', 'upcoming', 'overdue', 'pending'], required: false },
    ] },
    { id: 'customer_aging', name: 'Customer Aging Analysis', description: 'Customers by debt aging bucket with totals.', parameters: [
        { name: 'minDebt', label: 'Minimum Debt (Optional)', type: 'number', required: false },
    ] },
    { id: 'flagged_issues', name: 'Flagged Issues Summary', description: 'Flagged items by type, status, collector, age.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'status', label: 'Flag Status', type: 'select', options: ['all', 'pending', 'acknowledged', 'resolved'], required: false },
        { name: 'flagType', label: 'Flag Type', type: 'select', options: ['all', 'REVIEW_FLAG', 'SALES_FLAG', 'LEGAL_FLAG'], required: false },
    ] },
    { id: 'visit_outcome_breakdown', name: 'Visit Outcome Breakdown', description: 'Visit counts per outcome with percentages.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
        { name: 'collectorId', label: 'Collector (Optional)', type: 'text', required: false },
    ] },
    { id: 'daily_cash_by_city', name: 'Daily Cash Collection by City', description: 'Cash collected per city per day.', parameters: [
        { name: 'startDate', label: 'Start Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date', type: 'date', required: true },
    ] },
];

module.exports = { availableReports };
