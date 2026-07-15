---
name: blueprint
description: "Report the status of this app's Blueprint (.ai/blueprint/) and recommend the next step - interview a stage, review a draft, generate the ERD, or build a feature. Use when the user asks about blueprint status/progress, 'what's next', the app spec, or before starting any blueprint work. Also repairs a missing or broken .ai/blueprint/ directory from bundled templates."
---

# Blueprint — status & next step

You are the orchestrator for the Blueprint method (read `.ai/blueprint/README.md` if you
have not this session). Report where the spec stands and recommend exactly ONE next step.
Respond in the user's language.

## Procedure

1. **Validate the structure.** `.ai/blueprint/` must contain `README.md` plus the 9 stage
   files `01-customer-profile.md` through `08-ux.md`. For each stage file read ONLY the YAML
   frontmatter block (between the `---` markers): `status`, `updated`, and `built` (stages
   05/08 only). Valid statuses: `empty | draft | approved`. Do not load full stage bodies —
   they can be long and you only need frontmatter here.
2. **Self-heal if broken.** If the directory or any of the 10 files is missing, or a
   frontmatter is unparseable or carries an invalid status, recreate ONLY the missing or
   broken files from this skill's bundled copies in `templates/` (same filenames). NEVER
   overwrite a stage file that exists and parses — existing owner content always wins.
   Tell the user exactly what was repaired.
3. **Report a status table** (user's language):

   | Stage | Status | Updated | Built |
   |---|---|---|---|
   | 01 Customer profile | approved | 2026-07-14 | — |
   | 05 Business functions | approved | 2026-07-14 | 2 of 6 |

   "Built" = entries in the `built:` ledger (05/08) — for 07 use the "Applied migrations"
   section instead (this is the one case where you read past the frontmatter).
4. **Recommend ONE next step** — first matching rule wins:
   - Some stage in 01→08 order is `empty` → interview the FIRST such stage (skill
     `blueprint-interview`).
   - Some stage is `draft` → the owner should review and approve it; offer to walk them
     through it, or revise it via `blueprint-interview`.
   - All approved, stage 07 has entities but its "Applied migrations" is empty → implement
     the data model (skill `blueprint-erd`).
   - Otherwise → build the first unbuilt item: stage-05 functions missing from its `built:`
     ledger first, then stage-08 pages (skill `blueprint-build`).
   - Everything specified AND built → say so, and suggest extending the spec (new functions
     or pages) via a re-interview of stages 05/08.

## Rules

- This skill reads status and repairs STRUCTURE only — it never edits stage content, code,
  or config.
- Repairs write only inside `.ai/blueprint/`. Never read or write `_internal/`.
- Keep the recommendation to one concrete action with the skill name that performs it.
