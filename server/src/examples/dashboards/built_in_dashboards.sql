-- REFERENCE ONLY — Credit Control built-in dashboard seed. NOT applied by the template.
--
-- CC seeds one shared, locked dashboard per scope (USER_ID NULL, IS_BUILT_IN true).
-- The shipped template Dashboard model is ORG-scoped (organizationId NOT NULL) and
-- uses unmapped column names, so adapt the columns to your schema before using:
--   - add the organizationId you want the built-ins to belong to
--   - the template maps to the `dashboards` table (not "AI_DASHBOARDS")
--
-- The shipped framework keeps the isBuiltIn column + GET /built-in/:role endpoint;
-- it just ships no seeds. Built-ins are locked from edit/delete in the controller.

-- CC original (user-level, unmapped names) — for reference:
INSERT INTO "AI_DASHBOARDS" ("DASHBOARD_ID", "USER_ID", "TITLE", "DESCRIPTION", "SCOPE", "IS_PUBLIC", "IS_BUILT_IN", "CREATED_AT", "UPDATED_AT")
VALUES
    ('00000000-0000-0000-0000-00000000a001', NULL, 'Visits Planning',
     'AI-powered planning dashboard — ask about overdue customers, priority cities, and weekly visit targets.',
     'strategist_dashboard', true, true, NOW(), NOW()),
    ('00000000-0000-0000-0000-00000000a002', NULL, 'Collections',
     'AI-powered cashflow dashboard — ask about collections, outstanding balances, and payment trends.',
     'controller_dashboard', true, true, NOW(), NOW()),
    ('00000000-0000-0000-0000-00000000a003', NULL, 'Relationships',
     'AI-powered relationship dashboard — ask about VIP neglect and customer sentiment.',
     'ambassador_dashboard', true, true, NOW(), NOW()),
    ('00000000-0000-0000-0000-00000000a004', NULL, 'Field Ops',
     'AI-powered audit dashboard — ask about GPS compliance and field operations gaps.',
     'fieldops_dashboard', true, true, NOW(), NOW())
ON CONFLICT ("DASHBOARD_ID") DO NOTHING;
