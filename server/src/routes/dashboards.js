/**
 * Dashboard Routes — AI dashboard builder.
 *
 * CRUD + AI card generation (/:id/cards) + execution (/:id/render, read-only SQL
 * guard) + layout. All routes are tenant-scoped and require a valid JWT.
 * See controllers/dashboardController.js.
 */

const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../sdk');
const dashboardController = require('../controllers/dashboardController');

router.use(authenticateJWT);

// Dashboard CRUD
router.get('/my-dashboards', dashboardController.getMyDashboards);
router.get('/built-in/:role', dashboardController.getBuiltInDashboard);
router.post('/', dashboardController.createDashboard);
router.get('/:id', dashboardController.getDashboard);
router.put('/:id', dashboardController.updateDashboard);
router.delete('/:id', dashboardController.deleteDashboard);

// Cards (AI generation + management) and execution
router.post('/:id/cards', dashboardController.generateQuery);
router.patch('/:id/cards/:cardId', dashboardController.updateCard);
router.delete('/:id/cards/:cardId', dashboardController.deleteCard);
router.post('/:id/render', dashboardController.renderDashboard);
router.patch('/:id/layout', dashboardController.updateLayout);

module.exports = router;
