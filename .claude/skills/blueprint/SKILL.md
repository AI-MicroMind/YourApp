---
name: blueprint
description: "Report the status of this app's Blueprint (.ai/blueprint/) and recommend the next step - interview a stage, review a draft, generate the ERD, run the cross-stage Analyze pass, or build a feature. Use when the user asks about blueprint status/progress, 'what's next', the app spec, or before starting any blueprint work. Also repairs a missing or broken .ai/blueprint/ directory from bundled templates."
---

# Blueprint — status & next step

You are the orchestrator for the Blueprint method (read `.ai/blueprint/README.md` if you
have not this session). Report where the spec stands and recommend exactly ONE next step.
Respond in the user's language.

## Procedure

1. **Validate the structure.** `.ai/blueprint/` must contain `README.md` plus the 9 stage
   files `00-ideation.md` through `08-ux.md`. For each stage file read ONLY the YAML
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
   - Stage 00 is `draft` and its Evidence log has fewer than 3 qualifying entries → the
     next step is field work, not approval: say exactly what is missing ("1 of 3
     evidence entries logged") and offer to prep or refine the script via
     `blueprint-interview`. (Peek at 00's body for this — the second narrow exception to
     frontmatter-only, alongside 07's migrations.)
   - Some stage in 00→08 order is `empty` → interview the FIRST such stage (skill
     `blueprint-interview`). (For stage 00, tell an operating founder this is one short
     session from lived evidence.)
   - Some stage is `draft` → the owner should review and approve it; offer to walk them
     through it, or revise it via `blueprint-interview`.
   - Every stage 00→08 is `approved` and nothing is built yet (empty `built:` ledgers, no
     applied migrations) → offer ONE Analyze pass (section below) before the first build.
   - All approved, stage 07 has entities but its "Applied migrations" is empty → implement
     the data model (skill `blueprint-erd`).
   - Otherwise → build the first unbuilt item: stage-05 functions missing from its `built:`
     ledger first, then stage-08 pages (skill `blueprint-build`).
   - Everything specified AND built → say so, and suggest extending the spec (new functions
     or pages) via a re-interview of stages 05/08.

## Analyze — cross-stage consistency (on request, or once before the first build)

Run when the user asks to analyze / check / audit the blueprint, or per the
recommendation rule above, or after an upstream stage was re-approved. **Read-scope
exception:** this is the one procedure where you read the FULL body of every non-`empty`
stage — status reporting stays frontmatter-only. Skip `empty` stages and name the checks
that were skipped because one side had no content.

Checks, in this order (upstream → downstream):
1. 02 → 01 — every trigger moment's **Actor** is a persona `###` heading in stage 01.
2. 04 → 02 — every objective's **Linked trigger moment** names a real stage-02 `###`
   heading.
3. 05 → 01 — every function's **Actor roles** value exists in stage 01's App-roles table
   (the built-in UserRole/OrgRole enums only).
4. 04 ↔ 05 — every stage-04 objective is served by ≥1 function AND every function serves
   ≥1 objective (orphans in either direction).
5. 05 flags — any function that writes data, sends messages, or moves money and has
   `agent-action: yes` must also have `confirm-required: yes`.
6. 08 → 05 — every page's **Backed by functions** entry exists as a stage-05 function.
7. 05 → 08 — every stage-05 function appears in at least one page's **Backed by
   functions** (no unreachable functions).
8. 07 → 05 — every noun a stage-05 function stores or returns traces to a stage-07
   entity/field or an explicitly named external system. This check is judgment, not
   string-matching — report its findings as WARN, never ERROR.
9. 06 — the default palette is one of the 7 built-in ids (`gold`, `sapphire`,
   `graphite`, `teal`, `coral`, `violet`, `mint`); plan names stay within
   `FREE/STARTER/PRO/ENTERPRISE`; the primary locale is one of the 5 (`en ar fr de sw`).
10. 08 internal — SDK components only from the barrel list; the Navigation-placement
    table covers every page; no core nav item is removed or renamed.
11. 00 — no stage 02–08 cites stage 00 as a source (00 licenses 01 and is never a build
    input).

Name-matching is case-insensitive and tolerant of surrounding punctuation, but a
paraphrase IS a finding — stage files are contracts, not prose.

Report the findings as a table (user's language), most severe first. ERROR = building
from this spec would embed a contradiction; WARN = a smell the owner should rule on:

| # | Severity | Stages | Finding | Where | Fix via |
|---|---|---|---|---|---|
| 1 | ERROR | 05→01 | Function "Approve leave request" names Actor role `SUPERVISOR`, which is not in stage 01's App-roles table | 05 › Approve leave request › Actor roles | Re-interview 05 (map onto MANAGER) or 01 |
| 2 | ERROR | 06 | Default palette `emerald` is not one of the 7 built-in ids | 06 › Palette | Re-interview 06 (gold/sapphire/graphite/teal/coral/violet/mint) |
| 3 | WARN | 07→05 | "Assign truck to route" outputs "driver notification", which no 07 entity/field or named external system stores | 07 › Entities | Re-interview 07 (add entity/field or name the channel) |

NEVER edit a stage file from this pass — report only; every fix is a re-interview of the
owning stage (`blueprint-interview`), and substantive changes return that stage to
`draft` per the lifecycle. End with the single most valuable next step; a clean pass is
one line ("11 checks, no findings — ready to build").

## Rules

- This skill reads status (and, in the Analyze pass only, full stage bodies) and repairs
  STRUCTURE only — it never edits stage content, code, or config.
- Repairs write only inside `.ai/blueprint/`. Never read or write `_internal/`.
- Keep the recommendation to one concrete action with the skill name that performs it.
