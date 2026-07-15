---
status: empty
updated: 2026-07-14
built: []
---

# Stage 05 — Business Functions

What the app DOES, expressed as business verbs. When built, each function becomes a
backend endpoint (`server/src/routes/app.js`) plus a client service method
(`client/src/services/appService.js`). The `agent-action` / `confirm-required` flags
are metadata that will later form the manifest of actions AI agents may perform for
users through MicroMind Core — no agent code is generated from them today.

## Business functions

<!-- Repeat the ### block per function. Name each as a verb phrase in the business's
     own language ("Submit timesheet", "Approve leave request", "Assign truck to
     route") — never raw CRUD ("Create record", "Update table"). 3–10 functions is
     the sweet spot for a first version. -->

### <Verb phrase>
- **Description:** <one or two sentences — what happens, in business terms>
- **Actor roles:** <which stage-01 roles may trigger it>
- **Inputs:** <what the actor provides>
- **Outputs:** <what changes, and what the actor gets back>
- **Permissions:** <who may do it; any row-level rules (e.g. "only own team's records")>
- **agent-action:** no
- **confirm-required:** yes

*Example (replace): "Assign truck to route" — Description: dispatcher picks an available truck for a planned route and the driver is notified; Actor roles: MANAGER; Inputs: route id, truck id; Outputs: route status becomes ASSIGNED, driver notification; Permissions: MANAGER and above, own organization only; agent-action: yes; confirm-required: yes.*

## Agent instructions (keep this section — do not delete)

- **Goal:** define 3–10 functions that together satisfy every stage-04 objective —
  the contract the backend will implement.
- **How to fill it:** read approved stages 01–04 first. Derive candidate functions
  from the trigger moments ("when X happens, what must the app let them DO?"),
  propose them, and iterate with the owner — at most 6 questions, in the owner's
  language. Write the file in English. Replace the inline example; keep this section
  verbatim.
- **Naming rule:** business verbs only, never raw CRUD. If the owner says "manage
  drivers", split it into the real verbs (register driver, deactivate driver, …).
- **Flag rules (`agent-action` / `confirm-required`):** default `agent-action: no` —
  flip to `yes` only when the owner explicitly wants AI agents to be able to perform
  it for users later. Read-only functions may pair `agent-action: yes` with
  `confirm-required: no`; anything that writes data, sends messages, or moves money
  MUST keep `confirm-required: yes`. These flags are recorded here and nowhere else.
- **Complete means:** 3–10 functions; every field present on each; every Actor role
  exists in stage 01's role table; every stage-04 objective is served by at least one
  function; flags set per the rules above.
- **When done:** set `status: draft`, bump `updated:`. Flip to `approved` only on the
  owner's explicit approval.
- **The `built:` ledger:** maintained by the build step, one entry per function
  actually implemented (`- id: <kebab-case name>`, `date:`, `files: [...]`). Never
  edit it during interviews except to correct a factual error.
- **Depends on:** stages 01–04 (approved).
- **Boundaries:** write only inside `.ai/blueprint/`; never read or write `_internal/`.
