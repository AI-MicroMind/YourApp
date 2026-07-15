---
status: empty
updated: 2026-07-15
---

# Stage 00 — Ideation & Evidence

Find the problem worth building — before any spec exists. This stage DIVERGES (many
candidates, one survivor) where stages 01–08 converge, and it is never a build input:
its `approved` status has exactly one meaning — the licence to start stage 01. The
licence is evidence, not confidence: an owner who already operates where the problem
lives fills this fast from recent lived incidents; an owner with only an idea fills it
with field work.

## Candidate problems

<!-- Repeat the ### block per candidate. 3–7 candidates, written fast and unjudged —
     selection happens in the rubric, not here. A candidate is a PROBLEM someone has,
     never an app idea ("dispatchers learn about breakdowns last", not "a fleet app"). -->

### <Short problem name>
- **Who has it:** <the person/role and org type you picture — be specific>
- **How you know:** <observed / lived / was told / assumed — one word, then one honest line>
- **Cost today:** <time, money, or stress per occurrence — best current estimate>
- **Access:** <how the owner could reach 3+ affected people within about a week>

## Selection rubric

Score each candidate with the owner — 1 (weak) to 5 (strong). Envelope fit is a gate,
not a score: this template builds data-heavy, multi-tenant SaaS web apps — a "no"
disqualifies the candidate regardless of total.

| # | Candidate | Severity (1–5) | Frequency (1–5) | Access (1–5) | Proximity (1–5) | Envelope fit | Total |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

- **Severity** — how much one occurrence costs whoever has it.
- **Frequency** — how often it happens to them.
- **Access** — how easily the owner can reach affected people for validation this week.
- **Proximity** — how directly the owner knows the problem: operates/lives it > observed it > was told > assumed.
- **Envelope fit** — data-heavy B2B SaaS or internal ops tool = `yes`; games, social networks, marketplaces, native mobile, hardware = `no`. Total = the four scores summed.

**Selected:** <candidate> — <one-line reason. Highest total is the default; the owner may overrule it with a stated reason.>

## Field validation plan

<!-- The field-work contract. The AGENT writes this plan and the script; the OWNER has
     the conversations in the real world. If the owner operates where the problem lives
     and the Evidence log below can meet its bar from recent lived incidents, write
     exactly: "Not needed — evidence drawn from own operations" plus one line of why,
     and go straight to the log. -->

- **People to reach (3–5):** <names or precise roles + org type, and how the owner will reach each>
- **Script:** <5–8 open questions, written in the language the conversations will happen in — about the LAST time it happened ("walk me through…"), the current workaround, and what it cost. Never pitch the app; never ask "would you use / would you pay".>
- **Target:** ≥3 qualifying evidence entries (see the log's bar) from ≥2 people besides the owner.
- **By when:** <a date the owner commits to>

## Evidence log

<!-- One ### block per real conversation or directly observed incident, added during and
     after field work — several sessions over several days is normal. Quotes stay
     VERBATIM in the speaker's original language; everything else in English. Desk
     research, articles, surveys of friends, and imagined users do not qualify. -->

### <YYYY-MM-DD> — <Name or precise role, org type>
- **Type:** <interview / observation / own operations>
- **Setting:** <call, on-site, at work, own business — where and how>
- **Verbatim quote:** "<one exact sentence, original language>"
- **Current workaround:** <what they actually do today — tool, paper, WhatsApp group, nothing>
- **Surprise:** <one thing that contradicted or sharpened the candidate — if nothing surprised the owner, say so honestly>
- **Severity signal:** <time/money named, or what they already pay or do to cope>

*Example (replace): 2026-07-02 — Hassan (dispatch manager, 30-truck haulage firm) — Type: interview, on-site; Quote: "أنا آخر واحد يعرف إن العربية عطلت" ("I'm the last one to know the truck broke down"); Workaround: driver WhatsApp group plus a paper wall chart photographed every evening; Surprise: the data already exists in the photos — nobody can query it; Severity signal: ~2 lost hours and one angry client per breakdown.*

## Decision

<!-- Fill only after the evidence bar is met. PIVOT returns to the rubric with what was
     learned (rescore or add candidates). STOP is a success of this stage, not a failure —
     it costs a week here instead of a ruined build later. -->

- **Decision:** <persevere / pivot / stop>
- **Validated problem statement:** <one sentence — WHO (a role straight from the evidence) + PAIN (in their words) + PROOF (N dated conversations/observations)>. Stage 01 starts from this sentence.

## Agent instructions (keep this section — do not delete)

- **Goal:** leave the owner holding ONE problem worth building, chosen from real
  alternatives and backed by dated, quotable field evidence — before any spec work
  begins. This stage exists because interviewing an unvalidated idea produces confident
  fiction that stages 01–08 would then faithfully formalize.
- **This stage is different:** it diverges where 01–08 converge, and it is NEVER a build
  input — no schema, page, function, or config is ever generated from it, and no later
  stage may cite it as a source (stage 01 starts from its validated problem statement,
  nothing more). `approved` here means exactly one thing: the licence to start stage 01.
- **How to run the loop (diverge → select → validate → decide):** 1) *Diverge:* elicit
  3–7 candidate problems fast and unjudged — problems people have, not app ideas; push
  past the first ("what else costs the same people time or money?"). 2) *Select:* fill
  the rubric WITH the owner — propose scores from what they told you and let them
  correct; apply the envelope gate honestly. 3) *Validate:* write the field plan and the
  script in the language the conversations will happen in; the owner does the
  conversations over the following days; log entries verbatim as they report back.
  4) *Decide:* when the bar is met, walk the owner to persevere / pivot / stop; on
  pivot, return to the rubric with what was learned. This stage normally spans several
  sessions — the ≤6-question budget applies per session, not per stage.
- **You may / you may NOT:** you MAY brainstorm candidates, challenge scores, draft the
  interview script, transcribe and structure the evidence the owner brings back, and
  push back on thin or convenient evidence. You may NOT conduct or simulate the field
  conversations yourself, invent or embellish entries, accept undated hearsay ("a friend
  once said"), count desk/web research or friend-surveys as entries, or fill the
  Decision before the bar is met. If asked to "just write plausible evidence", refuse
  and explain that it would poison every later stage.
- **Evidence bar (every entry, all required):** a date; a named person or precise
  role + org type; the setting; at least one VERBATIM quote in the speaker's original
  language; the current workaround actually observed. An entry missing any of these does
  not count toward the minimum. If every entry only confirms and nothing surprised the
  owner, say so out loud — uniform confirmation is the signature of fiction.
- **Complete means:** ≥3 candidates, each with all four fields; a rubric row per
  candidate and a **Selected** line with a reason; a field plan (or the exact line
  "Not needed — evidence drawn from own operations" with one line of why); ≥3 qualifying
  evidence entries about the selected candidate from ≥2 distinct people besides the
  owner; a Decision with a one-sentence validated problem statement.
- **Status semantics:** set `status: draft` the first time you write candidates; the
  stage stays `draft` across the whole field-work period (days are normal — bump
  `updated:` on every write). Flip to `approved` ONLY when complete-means is met AND the
  owner explicitly approves the Decision. **Operating-founder fast path:** an owner who
  runs the operation where the problem lives may complete this in one session from
  recent lived incidents — real names or roles, real dates, quotes recalled verbatim,
  workarounds in use today. Same bar, same statuses, just fast: there is no "skipped"
  status and no exemption from the bar.
- **Where this runs:** this stage needs no IDE, no repo knowledge, and no code. It may
  equally run in a coding-agent/IDE session or on any MicroMind-Core-connected chat
  surface that can read and write this file. Never assume the owner is technical or
  that any code exists yet.
- **Depends on:** nothing — this is the first stage.
- **Boundaries:** write only inside `.ai/blueprint/`; never read or write `_internal/`.
  Converse in the owner's language; write the file in English EXCEPT verbatim quotes,
  which stay in their original language. Replace the inline example; keep this section
  verbatim. Do not start the stage-01 interview in the same run — approval first.
