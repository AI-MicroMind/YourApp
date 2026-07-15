---
name: blueprint-erd
description: "Turn Blueprint stages 05 (business functions) and 07 (ERD) into the Prisma data model - propose entities, iterate with the owner, then generate tenancy-correct models in server/prisma/schema.prisma, run the migration, and update the seed. Use when the user asks to design the database, create models/tables, or implement the ERD from the blueprint."
---

# Blueprint ERD — from functions to Prisma models

Design the data model WITH the owner (authoring stage 07), then implement it: Prisma
models, migration, seed. Converse in the user's language; stage files are written in
English.

## Preconditions

- `.ai/blueprint/05-business-functions.md` must be `approved`. If not, stop and point to
  `blueprint-interview`.
- This skill AUTHORS stage 07 — it may currently be `empty`, `draft`, or `approved`. If 07
  is already `approved` with entities, confirm with the owner and skip Part A.

## Part A — design with the owner (chat only, no code)

1. Read stages 01, 05, and 07. Derive candidate entities from the functions'
   Inputs/Outputs — every noun a function stores or returns needs a home.
2. Propose a plain-language entity table in chat (entity / purpose / key fields / which
   functions use it). No Prisma jargon with the owner.
3. Iterate — at most 6 questions. Then write the agreed model into 07 under its existing
   headings (entity `###` blocks with field tables, Relationships, Enums; keep its
   Agent-instructions section verbatim; `updated:` today).
4. Set `status: approved` ONLY if the owner explicitly approved the model in this
   conversation; otherwise leave `draft` and STOP — Part B builds only from an approved 07.

## Part B — implement (only from an approved 07)

5. **Models** in `server/prisma/schema.prisma`. Every tenant-scoped entity uses the
   template's EXACT pattern (exemplar: `model Dashboard` in the same file):

   ```prisma
   model Thing {
     id             String   @id @default(uuid())
     organizationId String
     // ...fields from stage 07...
     createdAt      DateTime @default(now())
     updatedAt      DateTime @updatedAt

     organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)

     @@index([organizationId])
     @@map("things")
   }
   ```

   - `@@map` is the snake_case PLURAL table name.
   - Append the back-relation (`things  Thing[]`) inside the `Organization` model's
     `// Relations` block.
   - Reuse template enums (`UserRole`, `OrgRole`, `DocumentType`, …) where they fit; add
     new enums in the ENUMS section at the bottom.
   - NEVER modify existing models beyond adding back-relations; never rename or drop
     template tables.
6. **Validate & migrate** — run every Prisma command with `server/` as the working
   directory (the repo path may contain spaces; relative from `server/` is safest):
   - `npx prisma format` then `npx prisma validate`.
   - If `DATABASE_URL` is configured (check `server/.env` exists and defines it — do NOT
     print its value): `npx prisma migrate dev --name <snake_case_name>` (stacks on the
     baseline `000000000000_init`), then `npx prisma generate`.
   - **Degraded path — no DATABASE_URL:** `prisma validate` still needs the variable to
     EXIST (it parses the URL but never connects). For that one command only, set a
     throwaway in-memory placeholder — PowerShell:
     `$env:DATABASE_URL = 'postgresql://placeholder:placeholder@localhost:5432/placeholder'`;
     bash: prefix the command with `DATABASE_URL='postgresql://…placeholder…'` — then
     stop after `validate`. The placeholder is never written to any file. Keep the
     schema changes and tell the owner: models are written and validated; once the
     database is configured, run `npx prisma migrate dev --name <snake_case_name>` from
     `server/` (then `npm run db:setup` for demo seed data). NEVER write a guessed
     connection string into `.env`, and never run `migrate` against a placeholder.
   - **Data safety:** if Prisma warns about drift and offers `migrate reset` (or any
     data-loss action) on a database that may hold real data — ABORT, change nothing, and
     surface the situation to the owner. Never accept a reset prompt yourself.
7. **Seed** — extend `server/prisma/seed.js` in its existing style: `upsert` calls
   (re-run-safe), attached to the demo organizations it already creates. A few realistic
   rows per new model.
8. **Ledger & verify** — if (and only if) the migration actually ran, append
   `- <migration folder name> — <date>` to 07's "Applied migrations" section and bump
   `updated:`. Finish with `npm run verify` at the repo root — it must pass.

## Rules

- Migrations only — never `prisma db push`, never hand-written SQL DDL.
- Runtime DB access in app code goes through `getPrisma()`
  (`server/src/sdk/database/client.js`) — never `new PrismaClient()` (seed.js is the one
  standing exception).
- Writes: stage 07, `schema.prisma`, `prisma/migrations/`, `seed.js` — nothing else.
  Never read or write `_internal/`.
