---
name: blueprint-interview
description: "Run the founder interview for the next (or a named) Blueprint stage in .ai/blueprint/ and write the stage file. Use when the user wants to define their app - ideation & evidence, customer, personas, trigger moments, goal, objectives, business functions, configuration, data model, or pages - or says 'interview me', 'let's fill the blueprint', or 'I don't have an idea yet', in any language."
---

# Blueprint interview — fill one stage

Interview the owner and write ONE stage of `.ai/blueprint/`. Each stage file is
self-describing: its embedded "Agent instructions" section defines what complete means for
that stage — that section is your authority; this skill only adds the workflow around it.

## Procedure

1. **Pick the stage.** If the user named one (by number or topic), use it. Otherwise take
   the first stage in 00→08 order whose `status` is not `approved`. If `.ai/blueprint/` is
   missing or broken, stop and run the `blueprint` skill first (it self-heals the
   structure).
2. **Load context.** Read the chosen stage file fully — headings, inline example, and its
   Agent-instructions section — plus every stage it depends on (listed there). If a
   dependency is not `approved`, say so and offer to interview that stage instead.
3. **Interview.** Converse in the user's language. At most 6 questions, asked in batches of
   2–3 — never a wall of questions. **Choose the questions with a coverage sweep (done
   silently, before asking anything):** sweep the stage's headings against six ambiguity
   classes — actors & roles · data & its lifecycle (created / changed / closed, by whom,
   when) · permissions & visibility · edge cases & failure moments · non-functionals that
   would change the design (volume, languages, compliance, devices) · integration
   boundaries (what deliberately stays outside the app). Mark each class resolved /
   material gap / not applicable to this stage, then spend the ≤6-question budget on the
   material gaps only, most consequential first. The sweep buys better question CHOICE,
   never more questions — the budget stays ≤6; for the rest, state your assumption ("I'm
   assuming X from stage 02 — correct me if I'm wrong") instead of asking. Propose
   concrete defaults from what you already know (earlier stages, this conversation, their
   business) so the owner corrects rather than composes. Mirror your understanding back
   before writing anything.
4. **Write the stage.** Content in ENGLISH under the stage's existing headings. Keep the
   "Agent instructions" section verbatim. Remove the `*Example (replace):*` line once real
   content replaces it. Set `status: draft` and `updated:` to today. Leave any `built:`
   ledger untouched.
5. **Close the loop.** Summarize what you wrote (user's language) and ask the owner to
   review. Only on their EXPLICIT approval in this conversation ("approved", "looks good,
   lock it") flip `status: approved`. Silence or "continue" is not approval.

## Rules

- ONE stage per run. After approval, name the next stage but do not start it unasked.
- Never fabricate business facts. If the owner doesn't know yet, write a `TBD:` marker and
  list the open TBDs in your summary.
- Stage 06 RECORDS configuration decisions — never edit `branding.js`, `themes.js`,
  `planConfig.js`, or `.env` files from an interview.
- Writes go only inside `.ai/blueprint/`. Never read or write `_internal/`.
- Revising a `draft` or `approved` stage uses this same procedure; the status returns to
  `draft` until the owner re-approves.
