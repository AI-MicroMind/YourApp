import api from './api';

/**
 * Co-Pilot API — propose actions from a natural-language question and execute
 * manager-confirmed actions (server/src/routes/copilot.js). Uses the shared
 * axios instance (auth header + global 401 handling).
 *
 * Proposals can take a while when the chatflow does real work — generous timeout.
 */
const COPILOT_TIMEOUT_MS = 180000;

export const propose = async (question) => {
    const response = await api.post(
        '/v1/copilot/propose',
        { question },
        { timeout: COPILOT_TIMEOUT_MS }
    );
    return response.data;
};

export const execute = async (actions) => {
    const response = await api.post(
        '/v1/copilot/execute',
        { actions },
        { timeout: COPILOT_TIMEOUT_MS }
    );
    return response.data;
};

export default { propose, execute };
