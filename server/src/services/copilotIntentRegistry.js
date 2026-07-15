/**
 * Co-Pilot intent registry — the single source of truth for what the Co-Pilot
 * is allowed to *do* (beyond chatting).
 *
 * Ships EMPTY by design. Out of the box the Co-Pilot is a pure chat assistant:
 * `/propose` returns narrative text with no actions. Register intents here to
 * give it confirmable actions (the manager always confirms before anything runs).
 *
 * Each intent entry:
 *   humanLabelKey : i18n key for the action's display name (e.g. 'copilot.actions.generic')
 *   schema        : { field: { type, required, values?, maxLength? } }
 *                   type ∈ 'uuid' | 'yyyy-mm-dd' | 'enum' | 'string' | 'number'
 *   references    : [{ field, table, optional? }]  — `table` must have a resolver
 *                   in copilotBridge.js REF_RESOLVERS (ships with 'user', 'organization')
 *   handler       : async (payload, user) => ({ success, result?, idempotent?, error? })
 *                   Reuse existing controllers via the exported `invokeController` shim.
 *
 * After adding an intent here, also teach the Co-Pilot chatflow (MicroMind canvas)
 * to emit it in its `proposed_actions` array. The two must stay in sync.
 *
 * A full, working reference (credit-control CREATE_TASK / UPDATE_TASK_DATE /
 * ADD_MANAGER_NOTE) lives in server/src/examples/copilot/.
 *
 * Example:
 *   const INTENT_REGISTRY = {
 *     CREATE_ITEM: {
 *       humanLabelKey: 'copilot.actions.generic',
 *       schema: {
 *         name:     { type: 'string', required: true, maxLength: 200 },
 *         dueDate:  { type: 'yyyy-mm-dd', required: false },
 *       },
 *       references: [],
 *       handler: async (payload, user) => {
 *         const item = await prisma.item.create({
 *           data: { ...payload, organizationId: user.organizationId },
 *         });
 *         return { success: true, result: { id: item.id } };
 *       },
 *     },
 *   };
 */

const INTENT_REGISTRY = {};

module.exports = { INTENT_REGISTRY };
