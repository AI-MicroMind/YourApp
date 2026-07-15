---
status: empty
updated: 2026-07-14
---

# Stage 01 — Customer Profile

Who this app serves. Every later stage names actors defined here — this is the first
spec stage (stage 00 validates the problem it profiles).

## Ideal customer profile

<!-- One short paragraph: company type/size/industry (B2B) or audience segment (B2C),
     and the context they operate in. -->

*Example (replace): Small logistics companies (5–50 trucks) that still dispatch by phone and track trips in spreadsheets.*

## Personas

<!-- Repeat the ### block per persona. 2–4 personas is typical; more usually means
     the app is trying to serve too many masters. -->

### <Persona name>
- **Role:** <job title or life role>
- **Context:** <where/when they use the app, devices, constraints>
- **Pains:** <the 2–3 pains this app addresses for them>

## App roles

Map each persona to the template's built-in roles. Do not invent new role enums here —
role model changes are an ERD decision (stage 07), and the defaults fit most apps.

- `UserRole` (platform-wide): `ADMIN`, `MANAGER`, `USER`, `VIEWER`
- `OrgRole` (within an organization): `OWNER`, `ADMIN`, `MEMBER`, `VIEWER`

| Persona | UserRole | OrgRole | Notes |
|---|---|---|---|
| | | | |

## Agent instructions (keep this section — do not delete)

- **Goal:** capture who the app serves, precisely enough that stages 02–08 can name
  actors by persona and gate features by role.
- **Readiness triage (before your first question — does not count toward the 6):** ask
  the owner to name ONE real person or precise role they have personally seen struggle
  with this problem, and when they last saw it happen. A specific, instant answer
  ("Hassan, our dispatcher — last Thursday") means proceed.
- If they cannot — the answer is hypothetical ("people would…", "students might…") —
  stop this interview and route to Stage 00 (Ideation & Evidence): an `approved` 00
  with a filled evidence log is the licence for this stage. Never fill 01 from
  imagination.
- **How to fill it:** interview the owner — at most 6 questions, asked in batches of
  2–3, in the owner's language. Propose sensible defaults from what they have already
  told you and let them correct you; mirror your understanding back before writing.
  Write the file content in English. Replace the inline example (delete its
  `*Example (replace):*` marker); keep this Agent-instructions section verbatim.
- **Complete means:** the ICP paragraph is filled; 2–4 personas each have Role,
  Context, and Pains; every persona has a row in the App-roles table using only the
  enum values listed above.
- **When done:** set `status: draft` and bump `updated:` in the frontmatter. Flip to
  `approved` only when the owner explicitly approves.
- **Depends on:** stage 00 (approved) — its validated problem statement is where this
  profile starts.
- **Boundaries:** write only inside `.ai/blueprint/`; never read or write `_internal/`.
