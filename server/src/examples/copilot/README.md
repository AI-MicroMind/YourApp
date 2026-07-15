# Co-Pilot intents — Credit Control reference

> **Reference only — not wired into the build.** These files show a complete,
> real-world implementation of the Co-Pilot action framework from the Credit
> Control app they were extracted from. They depend on Prisma models
> (`customer`, `task`, `visitLog`) and a `managerController` that do **not** exist
> in the clean base template, so they will not run as-is. Use them as a pattern.

The shipped framework lives in:
- `server/src/services/copilotIntentRegistry.js` — empty registry (add intents here)
- `server/src/services/copilotBridge.js` — generic, registry-driven bridge
- `server/src/services/aiRehydrator.js` — generic UUID→name (User) rehydration
- `server/src/controllers/copilotController.js` — propose/execute orchestration
- `server/src/routes/copilot.js` — `/api/v1/copilot/propose` + `/execute`
- `server/src/config/micromind.js` + `services/micromindService.js` — MicroMind Core

## How to add a real intent (the pattern these files demonstrate)

1. **Register the intent** in `services/copilotIntentRegistry.js`:
   ```js
   const INTENT_REGISTRY = {
     CREATE_TASK: {
       humanLabelKey: 'copilot.actions.createTask',     // add to all 5 locales
       schema: {
         customerId:    { type: 'uuid', required: true },
         scheduledDate: { type: 'yyyy-mm-dd', required: true },
       },
       references: [{ field: 'customerId', table: 'customer' }],
       handler: async (payload, user) => { /* ...create + return {success,result} */ },
     },
   };
   ```
2. **Add a reference resolver** for any new `table` in `copilotBridge.js` `REF_RESOLVERS`
   (the template ships `user` + `organization`).
3. **Reuse existing controllers** from your handler via the exported
   `invokeController(handler, { user, body, params })` shim — never reimplement
   business logic. See `copilotBridge.example.js` (`executeCreateTask`).
4. **Teach the MicroMind chatflow** to emit the new action in its
   `proposed_actions` array (the registry and the chatflow prompt must stay in sync).
5. **Add the i18n keys** (`copilot.actions.*`, any new `copilot.errors.*`) to all 5
   locale files. `copilot.locale.example.json` here has the CC-specific keys.

## Files
- `copilotIntentRegistry.example.js` — the 3 CC intents (CREATE_TASK / UPDATE_TASK_DATE / ADD_MANAGER_NOTE).
- `copilotBridge.example.js` — CC bridge: schema + reference resolution (incl. the "must be a COLLECTOR" role gate), the 10s idempotency window, and in-process `managerController` calls.
- `aiRehydrator.example.js` — CC rehydrator that resolves both `customer` and `user` UUIDs to names.
- `copilot.locale.example.json` — the CC-specific `copilot.*` strings (e.g. `errors.notACollector`, `actions.createTask`).
