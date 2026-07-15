# The Blueprint — your app's spec, readable by humans and agents

The Blueprint is a staged, machine-readable definition of the app you are building
on this template: who it serves, when they need it, what it must achieve, what it
does, how it stores data, and what its screens look like. You fill it once through
a guided interview; AI coding agents then build features FROM it instead of
guessing — always through the template's supported 7-step feature path, always
gated by `npm run verify`.

It is IDE-agnostic by design: every stage file ends with an embedded
**Agent instructions** block, so any coding agent (Claude Code, Codex, Antigravity,
Cursor, …) can run the method by just reading the files. Claude Code users
additionally get four project skills as shortcuts (see below).

## The stages

Fill them in numeric order — each stage builds on the ones before it.

| Stage | File | Captures | Feeds |
|---|---|---|---|
| 00 | `00-ideation.md` | Divergent idea selection + dated field evidence | Licenses 01 — never a build input |
| 01 | `01-customer-profile.md` | Who the app serves; personas; role mapping | 02, 05, 08 |
| 02 | `02-trigger-moments.md` | The concrete situations that make someone open the app | 03, 04, 05 |
| 03 | `03-goal.md` | One-sentence north star + explicit out-of-scope fence | 04, 05 |
| 04 | `04-objectives.md` | Measurable objectives linked to trigger moments | 05, 08 |
| 05 | `05-business-functions.md` | What the app DOES (business verbs, permissions, agent-action flags) | 07, 08, build |
| 06 | `06-configuration.md` | Identity, default palette, locales, plans, auth notes | build (config) |
| 07 | `07-erd.md` | Data model: entities, relationships, enums + migration ledger | build (schema) |
| 08 | `08-ux.md` | Pages, navigation placement, SDK components per page | build (pages) |

## Status lifecycle

Each stage file's frontmatter carries `status:` and `updated:` (date of last write).

- `empty` — as shipped: skeleton headings and one inline example, no real content.
- `draft` — an agent filled it after interviewing the owner; awaiting owner review.
- `approved` — the owner explicitly approved it; it is now a valid build input.

| Transition | Who flips it |
|---|---|
| `empty` → `draft` | The agent, after interviewing the owner and writing the content |
| `draft` → `draft` | The agent, when the owner requests revisions |
| `draft` → `approved` | The agent records it ONLY on the owner's explicit approval ("approved", "looks good, lock it") |
| `approved` → `draft` | The owner reopens a stage to change it; re-approve before building from it again |

## How agents use the Blueprint

1. Read this README, then stages 00 → 08 (frontmatter first — it tells you each stage's state).
2. **Only `approved` stages are build inputs.** Never generate schema, pages, or endpoints
   from an `empty` or `draft` stage — interview and get approval first. Stage 00 is the
   inverse exception: even `approved` it is never a build input — nothing is ever
   generated from it (it licenses stage 01, nothing more).
3. Each stage file is self-guiding: follow its embedded *Agent instructions* block to
   interview the owner and fill it. Converse in the owner's language; write the file
   content in English (the canonical spec language).
4. Blueprint work writes ONLY inside `.ai/blueprint/`. Building the app from it is a
   separate act that follows the feature path below. Never read or write `_internal/`
   (master-repo internals; absent from shipped copies).

**Claude Code shortcuts** (open your session at the repo root so skills are discovered):
`blueprint` (status + next step), `blueprint-interview` (fill the next stage),
`blueprint-erd` (stages 05+07 → Prisma models + migration), `blueprint-build`
(one feature end-to-end from the approved spec).

## From spec to code — the mapping

Building from the Blueprint always follows the template's supported feature path
(`.ai/constitution.md`, "How to add a feature"):

| Blueprint source | Becomes | Via |
|---|---|---|
| Stage 08 page | Page + route + nav item + i18n keys ×5 locales | Feature path steps 1–4 |
| Stage 05 function | Endpoint in `server/src/routes/app.js` + method in `client/src/services/appService.js` | Feature path steps 5–6 |
| Stage 07 entity | Prisma model (tenancy pattern) + migration + seed | Prisma workflow |
| Stage 06 decisions | `branding.js` / `themes.js` `DEFAULT_PALETTE` / `planConfig.js` edits | Config edit |

Every build step ends with `npm run verify` — it must pass before the work is done.

## Versioning & the ledgers

This template is distributed by folder copy (no git assumed), so the Blueprint keeps
its own history:

- `updated:` in each stage's frontmatter — bumped on every write.
- `built:` frontmatter ledger on stages 05 and 08 — the build appends one entry per
  function/page actually implemented (`id`, `date`, `files`). An empty `built: []`
  with an `approved` status means "specified but not yet built".
- **Applied migrations** section in stage 07 — one line per migration actually run.

Together these tell any agent (or human) exactly how far the app has progressed
without reading a line of code.

## Relation to other spec workflows

The Blueprint replaces spec-driven toolkits (e.g. GitHub's spec-kit) in this template —
do not layer both: two spec systems with competing constitutions confuse every agent
that follows. The interview's coverage sweep and the orchestrator's Analyze pass are
patterns adapted from spec-kit (MIT-licensed). Spec-kit's "plan" phase is deliberately
absent here: this template IS the plan (fixed stack, SDKs, tenancy pattern, the 7-step
feature path), and its guardrails exist so agents never re-decide it.
