/**
 * MicroMind Core connection config.
 *
 * Resolves the base URL, bearer token, timeout, and a registry of chatflow IDs
 * (role → chatflow UUID) used by services/micromindService.js.
 *
 * Env reconciliation — both naming schemes are supported so existing template
 * deployments keep working:
 *   - Preferred:  MICROMIND_BASE_URL / MICROMIND_BEARER_TOKEN / MICROMIND_CHATFLOW_COPILOT
 *   - Fallback:   AI_API_URL        / AI_API_KEY             / AI_CHATFLOW_ID
 *
 * The prediction endpoint is `${baseUrl}/${chatflowId}`. We normalize baseUrl so
 * either `https://host` or `https://host/api/v1/prediction` works — the suffix is
 * appended when missing.
 */

function normalizeBaseUrl(raw) {
    let url = (raw || '').replace(/\/+$/, '');
    if (!url) return '';
    if (!/\/api\/v1\/prediction$/.test(url)) {
        url = `${url}/api/v1/prediction`;
    }
    return url;
}

const baseUrl = normalizeBaseUrl(process.env.MICROMIND_BASE_URL || process.env.AI_API_URL);
const bearerToken = process.env.MICROMIND_BEARER_TOKEN || process.env.AI_API_KEY || '';

// Outbound fetch timeout for calls to MicroMind Core. Default 180s accommodates
// long-running AI-reasoning queries. Note: any reverse proxy (ALB / nginx) idle
// timeout in front of Express must also be ≥ this value, or the proxy returns its
// own 504 before the app can respond.
const parsedTimeout = parseInt(process.env.MICROMIND_TIMEOUT_MS, 10);
const timeoutMs = Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : 180000;

// Role → chatflow UUID registry. Add your own agents here (one env var each) and
// reference them by role from micromindService.callChatflow({ role, ... }).
const defaultChatflow = process.env.AI_CHATFLOW_ID || process.env.MICROMIND_CHATFLOW_COPILOT;
const chatflows = {
    // The action-capable Co-Pilot agent (My Co-Pilots page).
    copilot: process.env.MICROMIND_CHATFLOW_COPILOT || process.env.AI_CHATFLOW_ID,
    // Generic default agent — used when no role-specific chatflow is registered.
    default: defaultChatflow,
};

// Frontend scope identifier → registry role. Empty by default; map your own
// scopes here when you add multiple agents. Display labels live in i18n.
const scopeMap = {};

function getChatflowId(role) {
    return chatflows[role] || chatflows.default;
}

function resolveScope(scope) {
    return scopeMap[scope] || null;
}

function isConfigured() {
    return Boolean(baseUrl && bearerToken);
}

function validateOnBoot() {
    if (!baseUrl) {
        console.warn('[micromind] WARN: MICROMIND_BASE_URL / AI_API_URL not set — AI features will return 503');
        return;
    }
    if (!bearerToken) {
        console.warn('[micromind] WARN: MICROMIND_BEARER_TOKEN / AI_API_KEY not set — AI features will return 503');
        return;
    }
    const configured = Object.entries(chatflows).filter(([, v]) => v).map(([k]) => k);
    const missing = Object.entries(chatflows).filter(([, v]) => !v).map(([k]) => k);
    console.log(`[micromind] config OK: base=${baseUrl}, ${configured.length}/${Object.keys(chatflows).length} chatflows registered, timeout=${timeoutMs}ms`);
    if (missing.length) {
        console.warn(`[micromind] WARN: unconfigured chatflows: ${missing.join(', ')}`);
    }
}

module.exports = {
    baseUrl,
    bearerToken,
    timeoutMs,
    chatflows,
    scopeMap,
    getChatflowId,
    resolveScope,
    isConfigured,
    validateOnBoot,
};
