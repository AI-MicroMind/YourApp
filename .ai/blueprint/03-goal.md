---
status: empty
updated: 2026-07-14
---

# Stage 03 — Goal

The single sentence that defines success, plus the fence that keeps scope honest.

## North-star goal

<!-- ONE sentence, shaped like: Help <persona> <achieve outcome> when <trigger>.
     If it takes two sentences, the goal isn't clear yet. -->

*Example (replace): Help dispatch managers keep every truck moving by turning breakdowns and delays into instantly re-planned routes.*

## Why this, why now

<!-- 2–4 bullets: why this problem, why this customer, why now. -->

## Out of scope

<!-- Explicit exclusions — the envelope guard. This template builds data-heavy,
     multi-tenant SaaS WEB apps; native mobile apps, hardware integrations,
     offline-first sync, and realtime audio/video are outside its envelope by
     default. List what THIS app will deliberately not do, so every future feature
     request can be tested against this list. -->

## Agent instructions (keep this section — do not delete)

- **Goal:** distill stages 01–02 into one sentence the owner would put on the wall,
  and an out-of-scope list that will survive feature-pressure later.
- **How to fill it:** read approved stages 01 and 02 first. Draft a candidate goal
  sentence YOURSELF from the highest-severity trigger moments, then offer it to the
  owner to react to — at most 6 questions total, in the owner's language. Push back
  gently if the goal is a feature list in disguise. Write the file in English.
  Replace the inline example; keep this section verbatim.
- **Complete means:** exactly one goal sentence; 2–4 "why" bullets; at least 3
  out-of-scope bullets (including any envelope exclusions the owner asked about).
- **When done:** set `status: draft`, bump `updated:`. Flip to `approved` only on the
  owner's explicit approval.
- **Depends on:** stages 01–02 (approved).
- **Boundaries:** write only inside `.ai/blueprint/`; never read or write `_internal/`.
