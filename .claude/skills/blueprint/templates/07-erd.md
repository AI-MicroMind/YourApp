---
status: empty
updated: 2026-07-14
---

# Stage 07 — ERD (Data Model)

The app's entities and relationships, derived from the stage-05 functions. When
built, these become Prisma models in `server/prisma/schema.prisma`, ADDED alongside
the template's core models (Organization, User, memberships, sessions,
subscriptions, invitations, dashboards, cards, reports, documents, chat history) —
core models are never modified except to add back-relations.

## Entities

<!-- Repeat the ### block per entity. Singular PascalCase names (Route, Truck,
     LeaveRequest). -->

### <EntityName>
<one-line purpose>

**Tenant-scoped:** yes

| Field | Type | Required | Notes |
|---|---|---|---|
| | | | |

*Example (replace): Truck — one vehicle in the fleet; Tenant-scoped: yes; fields: plateNumber String required unique-per-org, capacityKg Int required, status TruckStatus required default ACTIVE.*

## Relationships

<!-- One bullet per relationship: "Route 1—N Stop (a Stop belongs to one Route,
     cascade on delete)". -->

## Enums

<!-- New enums only, with values. Reuse template enums where they fit
     (UserRole, OrgRole, SubscriptionPlan, DocumentType). -->

## Applied migrations

<!-- Ledger — the build appends one line per migration actually run:
     "- 20260714120000_add_fleet_models — 2026-07-14". Empty until then. -->

## Agent instructions (keep this section — do not delete)

- **Goal:** a data model that can store every noun in stage 05's inputs/outputs —
  designed WITH the owner in plain business language, recorded here precisely enough
  to generate Prisma models from.
- **How to fill it:** requires stage 05 approved. Derive candidate entities from the
  functions' inputs/outputs, propose them as a plain-language table in chat (no
  Prisma jargon with the owner), and iterate — at most 6 questions, in the owner's
  language. Write the file in English. Replace the inline example; keep this section
  verbatim.
- **Tenancy is the default:** every entity is `Tenant-scoped: yes` unless the owner
  gives an explicit reason (global lookup data only). When built, every tenant-scoped
  model MUST follow the template's exact pattern (exemplar: `Dashboard` in
  `server/prisma/schema.prisma`):

  ```prisma
  model Thing {
    id             String   @id @default(uuid())
    organizationId String
    // ...your fields...
    createdAt      DateTime @default(now())
    updatedAt      DateTime @updatedAt

    organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)

    @@index([organizationId])
    @@map("things")
  }
  ```

  plus a back-relation (`things Thing[]`) added to the Organization model's
  relations block, and `@@map` to the snake_case plural table name.
- **Complete means:** every noun that stage-05 functions store or return traces to
  an entity+field here (or an explicitly named external system); every entity has a
  purpose line, a Tenant-scoped answer, and a filled field table; relationships and
  new enums are listed; template enums are reused where they fit.
- **When done:** set `status: draft`, bump `updated:`. Flip to `approved` only on the
  owner's explicit approval. Generating models, running the migration, and updating
  the seed are the BUILD step (Claude Code: `blueprint-erd`), which appends to
  "Applied migrations" here.
- **Depends on:** stage 05 (approved).
- **Boundaries:** interviews write only inside `.ai/blueprint/`; never read or write
  `_internal/`.
