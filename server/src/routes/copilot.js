/**
 * Co-Pilot routes — the action-capable AI assistant (My Co-Pilots page).
 *
 *   POST /api/v1/copilot/propose   → agent narrative + (optional) proposed_actions
 *   POST /api/v1/copilot/execute   → runs a confirmed action via the intent bridge
 *
 * Both require authentication. The Co-Pilot is core for any signed-in user; if you
 * want to restrict it (e.g. managers only), add a role guard — see the commented
 * example below.
 */

const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../sdk');
const copilotController = require('../controllers/copilotController');

router.use(authenticateJWT);
// To restrict to a role, uncomment:
// const { requireRole } = require('../sdk');
// router.use(requireRole('MANAGER', 'ADMIN'));

router.post('/propose', copilotController.proposeActions);
router.post('/execute', copilotController.executeActions);

module.exports = router;
