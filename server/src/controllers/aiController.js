// AI chat controller — the multi-agent Report Bot proxy to MicroMind Core.
//
// Reuses the shared MicroMind framework (config/micromind, services/micromindService,
// services/aiRehydrator) added for the Co-Pilot. Generic and domain-agnostic: a
// request's `scope` is resolved to a chatflow role via config.resolveScope(); when a
// scope isn't mapped it falls back to the `default` chatflow, so the Report Bot works
// out of the box and gains real multi-agent routing as you register scopes.

const micromind = require('../services/micromindService');
const micromindConfig = require('../config/micromind');
const { rehydrateResponse } = require('../services/aiRehydrator');

// Fallback role when no scope maps to a chatflow. The template's config registers a
// `default` chatflow (AI_CHATFLOW_ID / MICROMIND_CHATFLOW_COPILOT).
const DEFAULT_ROLE = 'default';

// POST /api/v1/ai/chat/e2b — MicroMind Core chatflow proxy.
// Body: { question, scope?, mode? }  (mode is logged; the frontend amends the
// question text per mode before sending). chatflowId? is accepted for legacy callers.
const sendE2BMessage = async (req, res) => {
    try {
        const { question, scope, mode, chatflowId } = req.body;

        if (!question) {
            return res.status(400).json({ message: 'Question is required' });
        }

        // Resolve role. Precedence: scope → legacy chatflowId reverse-lookup → default.
        // Unknown scopes fall back to the default chatflow (no hard error) so the bot
        // stays usable until you wire scope-specific chatflows in config/micromind.js.
        let role = DEFAULT_ROLE;
        if (scope) {
            role = micromindConfig.resolveScope(scope) || DEFAULT_ROLE;
        } else if (chatflowId) {
            role = Object.keys(micromindConfig.chatflows).find(
                r => micromindConfig.chatflows[r] === chatflowId
            ) || DEFAULT_ROLE;
        }

        console.log(`[ai] chat scope=${scope || '-'} mode=${mode || '-'} role=${role} qLen=${question.length}`);

        const result = await micromind.callChatflow({ role, question });

        // Replace UUIDs with human-readable names where possible (non-fatal).
        // Scoped to the caller's org so names never leak across tenants.
        try {
            const stats = await rehydrateResponse(result, req.user?.organizationId);
            if (stats.found > 0) {
                console.log(`[ai] rehydrated ${stats.replaced}/${stats.found} UUIDs role=${role}`);
            }
        } catch (rehydrateErr) {
            console.error(`[ai] rehydrate failed role=${role}: ${rehydrateErr.message}`);
        }

        // Rewrite artifact URLs → our image proxy so the browser fetches via the app.
        const chatId = result.chatId || result.sessionId || result.chatMessageId || 'preview';
        if (result.artifacts && Array.isArray(result.artifacts)) {
            result.artifacts = result.artifacts.map(artifact => {
                if (typeof artifact === 'object' && artifact !== null) {
                    let filename = null;

                    if (artifact.data && typeof artifact.data === 'string') {
                        filename = artifact.data.startsWith('FILE-STORAGE::')
                            ? artifact.data.replace('FILE-STORAGE::', '')
                            : artifact.data.split('/').pop();
                    } else if (artifact.url) {
                        // Leave fully-qualified external URLs untouched.
                        if (artifact.url.startsWith('http://') || artifact.url.startsWith('https://')) {
                            return { ...artifact, type: artifact.type || 'png', format: artifact.format || 'png' };
                        }
                        filename = artifact.url.startsWith('FILE-STORAGE::')
                            ? artifact.url.replace('FILE-STORAGE::', '')
                            : artifact.url.split('/').pop();
                    }

                    if (filename) {
                        return {
                            type: artifact.type || 'png',
                            url: `/api/v1/ai/image/${filename}?chatId=${chatId}&role=${role}`,
                            format: artifact.format || artifact.type || 'png',
                            originalFilename: filename,
                            chatId,
                        };
                    }
                }
                return artifact;
            });
        }

        result._role = role; // echo so the frontend can pass it back on image fetches
        res.json(result);
    } catch (error) {
        if (error.name === 'MicromindError') {
            return res.status(error.status).json({
                message: error.message,
                upstreamStatus: error.upstreamStatus,
                upstreamBody: error.upstreamBody,
            });
        }
        console.error('[ai] chat unexpected error:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
};

// GET /api/v1/ai/image/:filename — proxy MicroMind-hosted artifact images.
// Query: chatId, role (preferred), or legacy chatflowId (reverse-looked-up).
const getE2BImage = async (req, res) => {
    try {
        const { filename } = req.params;
        const { chatId, role: requestedRole, chatflowId } = req.query;

        let role = requestedRole;
        if (!role && chatflowId) {
            role = Object.keys(micromindConfig.chatflows).find(
                r => micromindConfig.chatflows[r] === chatflowId
            );
        }
        if (!role) role = DEFAULT_ROLE;

        const { buffer, contentType } = await micromind.fetchImage({ role, filename, chatId });
        res.set('Content-Type', contentType);
        res.set('Cache-Control', 'public, max-age=86400');
        return res.send(buffer);
    } catch (error) {
        if (error.name === 'MicromindError') {
            return res.status(error.status).json({ message: error.message });
        }
        console.error('[ai] image unexpected error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { sendE2BMessage, getE2BImage };
