---
status: empty
updated: 2026-07-14
---

# Stage 02 — Trigger Moments

The concrete situations that make a persona reach for this app. Sharp trigger moments
make features obvious; vague ones produce feature soup.

## Trigger moments

<!-- Repeat the ### block per moment. 3–6 is typical; order by importance.
     Name each moment as a short, concrete situation — not a feature. -->

### <Short name of the moment>
- **Situation:** <what just happened, or is about to happen>
- **Actor:** <persona from stage 01>
- **Current workaround:** <how they cope today, without this app>
- **Frequency:** <daily / weekly / monthly / rare-but-critical>
- **Pain severity:** <low / medium / high>

*Example (replace): "Truck breaks down mid-route" — Situation: a loaded truck fails during a delivery run; Actor: Dispatch manager; Current workaround: phone calls and group chats; Frequency: weekly; Pain severity: high.*

## Agent instructions (keep this section — do not delete)

- **Goal:** collect 3–6 concrete, real situations that will justify every feature the
  app gets. If a later feature can't be traced to a moment here, it's scope creep.
- **How to fill it:** read the approved stage 01 first. Interview the owner — at most
  6 questions, in batches of 2–3, in the owner's language ("walk me through the last
  time X went wrong" works better than "what are your triggers?"). Write the file in
  English. Replace the inline example; keep this section verbatim.
- **Complete means:** 3–6 moments; each has all five fields; every Actor is a persona
  that exists in stage 01; at least one moment is `high` severity (if none is, ask the
  owner why this app should exist).
- **When done:** set `status: draft`, bump `updated:`. Flip to `approved` only on the
  owner's explicit approval.
- **Depends on:** stage 01 (approved).
- **Boundaries:** write only inside `.ai/blueprint/`; never read or write `_internal/`.
