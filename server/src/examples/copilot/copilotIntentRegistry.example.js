/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control intents. NOT wired into the build.
 * Copy entries into server/src/services/copilotIntentRegistry.js and adapt.
 * Requires Prisma models (customer, task, visitLog) not present in the template.
 * ───────────────────────────────────────────────────────────────────────── */

const TASK_TYPES = ['COLLECTION', 'VISIT', 'RECONCILIATION', 'SITE_EVALUATION', 'DAMAGED_GOODS'];
const TARGET_STATUSES = ['DRAFT', 'APPROVED', 'PUBLISHED'];

const INTENT_REGISTRY = {
    CREATE_TASK: {
        humanLabelKey: 'copilot.actions.createTask',
        schema: {
            customerId:       { type: 'uuid',       required: true },
            taskType:         { type: 'enum',       required: true, values: TASK_TYPES },
            scheduledDate:    { type: 'yyyy-mm-dd', required: true },
            assignedToUserId: { type: 'uuid',       required: true }, // MUST be a COLLECTOR
            targetStatus:     { type: 'enum',       required: false, values: TARGET_STATUSES, default: 'DRAFT' },
        },
        references: [
            { field: 'customerId', table: 'customer' },
            { field: 'assignedToUserId', table: 'user' },
        ],
    },
    UPDATE_TASK_DATE: {
        humanLabelKey: 'copilot.actions.updateTaskDate',
        schema: {
            taskId:        { type: 'uuid',       required: true },
            scheduledDate: { type: 'yyyy-mm-dd', required: true },
        },
        references: [
            { field: 'taskId', table: 'task' },
        ],
    },
    ADD_MANAGER_NOTE: {
        humanLabelKey: 'copilot.actions.addManagerNote',
        schema: {
            visitId: { type: 'uuid',   required: true },
            content: { type: 'string', required: true, maxLength: 2000 },
        },
        references: [
            { field: 'visitId', table: 'visitLog' },
        ],
    },
};

module.exports = { INTENT_REGISTRY, TASK_TYPES, TARGET_STATUSES };
