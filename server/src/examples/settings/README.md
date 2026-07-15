# Settings & User Management — reference notes (NOT wired)

The template's **Settings page** ships a complete, generic, multi-tenant
implementation:

- **Self-service security** (`server/src/routes/auth.js`): `PUT /profile`,
  `PUT /change-password`, `POST /profile-picture` (S3 via the SDK `fileService` +
  `multer`/`sharp`), `POST /enable-2fa` → `verify-2fa` → `disable-2fa` (TOTP via
  `speakeasy`/`qrcode`), and a 2FA challenge in `POST /login`.
- **Admin user lifecycle** (`server/src/routes/organization.js`, OWNER/ADMIN,
  org-scoped): `POST /members` (create), `PUT /members/:id` (edit),
  `POST /members/:id/reset-password`, `PUT /members/:id/status` (de/reactivate),
  `PUT /members/:id/toggle-2fa`.
- **Frontend**: `client/src/pages/SettingsPage.jsx` (Profile tab + CC-style user
  table with filters/modals), `client/src/services/authService.js` +
  `organizationService.js`.

Because these features are generic SaaS concerns, there is **no domain example to
copy** — unlike Co-Pilot / Report Bot / Dashboards / Reports. This file only
records how the **source Credit Control app** differed, so you don't accidentally
re-introduce its single-tenant assumptions:

| Concern | Credit Control (source) | This template |
|---|---|---|
| Login identity | `username` (separate field, lowercased) | **email** (no username field) |
| Tenancy | single-tenant flat user list | **multi-tenant**, scoped by `organizationId` via `OrganizationMember` |
| Roles | global `ADMIN/MANAGER/COLLECTOR/ANALYST/ENGINEER` | org roles `OWNER/ADMIN/MEMBER/VIEWER` (+ global `UserRole`) |
| Reset-password scope | managers may reset **COLLECTOR** accounts only | any OWNER/ADMIN may reset any member of **their org** (never self) |
| Add user | username + auto password `username+12345678` | email + optional initial password (default `localpart+12345678`) |
| Avatar storage | S3 key `profiles/profile-<userId>-<ts>.jpg`, sharp 200×200 | SDK `fileService` key `<orgId>/avatars/<ts>-avatar-<userId>.jpg`, sharp 200×200 |
| 2FA | `speakeasy` TOTP, `window: 2`, no backup codes | identical approach |

**If you adapt admin actions:** always re-verify the target is an
`OrganizationMember` of `req.user.organizationId` before mutating the `User`
(the template helpers `getOrgMember` / `getUserOrgRole` / `hasRoleLevel` do this).
Never trust a raw user id from the client without the org-membership check —
that's the multi-tenant isolation boundary.
