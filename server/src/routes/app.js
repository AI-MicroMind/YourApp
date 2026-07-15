/**
 * App Routes — Generic Template Starter
 *
 * This is the canonical place to add your application's API endpoints.
 * It ships with a few generic, documented stubs that return empty data so
 * the frontend renders without errors. Replace the stub bodies with real
 * Prisma queries as you build your app.
 *
 * ─────────────────────────────────────────────────────────────────────────
 * RECOMMENDED PATTERN — use the Backend SDK (server/src/sdk) and always
 * scope queries by the authenticated user's organizationId (multi-tenancy):
 *
 *   const { success, created } = require('../sdk');
 *   const { getPrisma } = require('../sdk/database/client');
 *   const prisma = getPrisma();
 *
 *   router.get('/items', async (req, res, next) => {
 *       try {
 *           const items = await prisma.item.findMany({
 *               where: { organizationId: req.user.organizationId }, // tenant scope
 *           });
 *           return success(res, items, 'Items loaded');
 *       } catch (err) {
 *           next(err);
 *       }
 *   });
 * ─────────────────────────────────────────────────────────────────────────
 */

const express = require('express');
const router = express.Router();
const { success, created, authenticateJWT } = require('../sdk');
const { REPORT_REGISTRY } = require('../reports/registry');

// All /api/app routes require a valid JWT (req.user = decoded token).
router.use(authenticateJWT);

/**
 * Generic collection example.
 * Replace the stub body with a real Prisma query scoped by organizationId.
 */
router.get('/items', (req, res) => {
    // const items = await prisma.item.findMany({ where: { organizationId: req.user.organizationId } });
    return success(res, [], 'Items loaded');
});

router.post('/items', (req, res) => {
    // const item = await prisma.item.create({ data: { ...req.body, organizationId: req.user.organizationId } });
    return created(res, { id: 'stub', ...req.body }, 'Item created');
});

/**
 * Documents — backs the generic Documents page (client/src/pages/DocumentsLibrary.jsx).
 * Returns an empty list until wired to the `Document` Prisma model + S3.
 */
router.get('/documents', (req, res) => {
    // const documents = await prisma.document.findMany({ where: { organizationId: req.user.organizationId } });
    return success(res, [], 'Documents loaded');
});

/**
 * Reports Explorer — runs a registered report (server/src/reports/registry.js).
 * Pure DB, tenant-scoped. Returns { data, details?, columns? }. Add reports by
 * registering a handler in the registry and a matching definition in
 * client/src/components/ReportsExplorer.jsx (availableReports), kept in sync by id.
 */
router.get('/reports/:reportId', async (req, res, next) => {
    try {
        const entry = REPORT_REGISTRY[req.params.reportId];
        if (!entry) {
            return res.status(404).json({ success: false, message: `Unknown report: ${req.params.reportId}` });
        }
        const result = await entry.handler({
            params: req.query,
            organizationId: req.user.organizationId,
        });
        return success(res, result, 'Report generated');
    } catch (err) {
        next(err);
    }
});

module.exports = router;
