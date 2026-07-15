// Co-Pilot orchestration: propose actions (call MicroMind, parse + rehydrate)
// and execute actions (run the bridge, return per-action results).
//
// proposeActions expects the chatflow to emit either a top-level proposed_actions
// array or a JSON object embedded in result.text (fenced or raw). executeActions
// takes manager-confirmed actions and runs them through the intent bridge. With
// an empty intent registry the Co-Pilot is a pure chat assistant (propose returns
// text, no actions); register intents in services/copilotIntentRegistry.js to add
// confirmable actions.

const micromind = require('../services/micromindService');
const micromindConfig = require('../config/micromind');
const { rehydrateStrings, rehydrateResponse } = require('../services/aiRehydrator');
const { executeIntent, INTENT_REGISTRY } = require('../services/copilotBridge');

const COPILOT_ROLE = 'copilot';

// POST /api/v1/copilot/propose
const proposeActions = async (req, res) => {
    try {
        const { question } = req.body;
        if (!question || !question.trim()) {
            return res.status(400).json({ message: 'Question is required' });
        }

        if (!micromindConfig.getChatflowId(COPILOT_ROLE)) {
            return res.status(503).json({ message: 'Co-Pilot chatflow not configured (MICROMIND_CHATFLOW_COPILOT / AI_CHATFLOW_ID missing)' });
        }

        console.log(`[copilot] propose qLen=${question.length} userId=${req.user?.id}`);
        const result = await micromind.callChatflow({ role: COPILOT_ROLE, question });

        const proposal = extractProposal(result);

        if (!proposal || !Array.isArray(proposal.proposed_actions) || proposal.proposed_actions.length === 0) {
            // Conversational reply with no actions — rehydrate the chat text and return.
            try { await rehydrateResponse(result, req.user?.organizationId); } catch (_) { /* non-fatal */ }
            return res.json({
                text: result.text || result.answer || result.response || '',
                proposed_actions: [],
            });
        }

        // Filter out actions whose intent type isn't in the registry. The agent is
        // supposed to constrain itself, but defend against drift.
        const validActions = [];
        const ignored = [];
        for (const action of proposal.proposed_actions) {
            if (action?.type && INTENT_REGISTRY[action.type]) {
                validActions.push(action);
            } else {
                ignored.push(action?.type || '<unknown>');
            }
        }
        if (ignored.length) {
            console.warn(`[copilot] ignored ${ignored.length} action(s) with unknown types: ${ignored.join(', ')}`);
        }

        // Annotate each action with its human label key and rehydrate UUIDs in the
        // summary so the user sees names rather than IDs.
        const summaries = validActions.map(a => a.summary || '');
        const { values: rehydratedSummaries } = await rehydrateStrings(
            [proposal.text || '', ...summaries],
            req.user?.organizationId
        );
        const narrativeText = rehydratedSummaries[0];
        const summaryRehydrated = rehydratedSummaries.slice(1);

        const enrichedActions = validActions.map((a, i) => ({
            actionId: a.actionId || `${a.type}-${Date.now()}-${i}`,
            type: a.type,
            humanLabelKey: INTENT_REGISTRY[a.type].humanLabelKey,
            summary: summaryRehydrated[i],
            payload: a.payload || {},
        }));

        return res.json({
            text: narrativeText,
            proposed_actions: enrichedActions,
        });
    } catch (error) {
        if (error.name === 'MicromindError') {
            return res.status(error.status).json({
                message: error.message,
                upstreamStatus: error.upstreamStatus,
            });
        }
        console.error('[copilot] propose error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// POST /api/v1/copilot/execute
// Body: { actions: [{ actionId, type, payload }, ...] }
const executeActions = async (req, res) => {
    try {
        const { actions } = req.body;
        if (!Array.isArray(actions) || actions.length === 0) {
            return res.status(400).json({ message: 'No actions provided' });
        }

        console.log(`[copilot] execute count=${actions.length} userId=${req.user?.id}`);

        const results = [];
        for (const action of actions) {
            const out = await executeIntent(action?.type, action?.payload, req.user);
            results.push({
                actionId: action?.actionId || null,
                type: action?.type || null,
                ...out,
            });
        }

        const successCount = results.filter(r => r.success).length;
        console.log(`[copilot] execute done success=${successCount}/${results.length}`);

        return res.json({ results });
    } catch (error) {
        console.error('[copilot] execute error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ---------- helpers ----------

// Extract a {text, proposed_actions} shape from MicroMind's response. The agent
// may emit it as a top-level field or inside a fenced ```json block in
// result.text. Tolerate both.
function extractProposal(result) {
    if (!result || typeof result !== 'object') return null;

    if (Array.isArray(result.proposed_actions)) {
        return { text: result.text || '', proposed_actions: result.proposed_actions };
    }

    const text = result.text || result.answer || result.response || '';
    if (typeof text !== 'string' || !text) return null;

    // Fenced ```json ... ``` block.
    const fenceMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (fenceMatch) {
        try {
            const parsed = JSON.parse(fenceMatch[1]);
            if (Array.isArray(parsed.proposed_actions)) {
                return { text: parsed.text || stripFencedBlock(text), proposed_actions: parsed.proposed_actions };
            }
        } catch (_) { /* fall through */ }
    }

    // Whole text is JSON.
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) {
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed.proposed_actions)) {
                return { text: parsed.text || '', proposed_actions: parsed.proposed_actions };
            }
        } catch (_) { /* fall through */ }
    }

    return null;
}

function stripFencedBlock(text) {
    return text.replace(/```json\s*[\s\S]*?\s*```/g, '').trim();
}

module.exports = { proposeActions, executeActions };
