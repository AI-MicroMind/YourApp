import api from './api';

/**
 * Report Bot AI API — the authenticated MicroMind Core chatflow proxy
 * (server: POST /api/v1/ai/chat/e2b). Uses the shared axios instance
 * (auth header + global 401 handling).
 *
 * Report generation can run long — the server itself allows 180s upstream.
 */
const AI_TIMEOUT_MS = 180000;

export const sendE2BMessage = async ({ question, scope, mode }) => {
    const response = await api.post(
        '/v1/ai/chat/e2b',
        { question, scope, mode },
        { timeout: AI_TIMEOUT_MS }
    );
    return response.data;
};

export default { sendE2BMessage };
