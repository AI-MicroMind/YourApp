/**
 * MicroMind Core client — generic proxy to the Flowise-based prediction API.
 *
 *   callChatflow({ role, question })  → POST ${baseUrl}/${chatflowId}  (Bearer auth)
 *   fetchImage({ role, filename })    → resolves an artifact image from MicroMind
 *
 * Errors are normalized to MicromindError with an HTTP-ish status so callers can
 * surface a clean message (503 not-configured, 502 unreachable, 504 timeout, …).
 */

const config = require('../config/micromind');

class MicromindError extends Error {
    constructor(message, { status = 500, upstreamStatus = null, upstreamBody = null } = {}) {
        super(message);
        this.name = 'MicromindError';
        this.status = status;
        this.upstreamStatus = upstreamStatus;
        this.upstreamBody = upstreamBody;
    }
}

function truncate(s, n = 200) {
    if (s == null) return '';
    const str = typeof s === 'string' ? s : JSON.stringify(s);
    return str.length > n ? str.slice(0, n) + '…' : str;
}

async function callChatflow({ role, question, overrideBody = null }) {
    if (!config.isConfigured()) {
        throw new MicromindError('MicroMind Core not configured (MICROMIND_BASE_URL / MICROMIND_BEARER_TOKEN missing)', { status: 503 });
    }

    const chatflowId = config.getChatflowId(role);
    if (!chatflowId) {
        throw new MicromindError(`No chatflow registered for role "${role}"`, { status: 503 });
    }

    const url = `${config.baseUrl}/${chatflowId}`;
    const body = overrideBody || { question };
    const qLen = typeof question === 'string' ? question.length : 0;
    const timeoutMs = config.timeoutMs;

    console.log(`[micromind] → role=${role} chatflow=${chatflowId} qLen=${qLen} timeoutMs=${timeoutMs} url=${url}`);
    const started = Date.now();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response;
    try {
        response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.bearerToken}`,
            },
            body: JSON.stringify(body),
            signal: controller.signal,
        });
    } catch (err) {
        const latency = Date.now() - started;
        if (err.name === 'AbortError') {
            console.error(`[micromind] ✗ role=${role} chatflow=${chatflowId} latency=${latency}ms ABORTED_TIMEOUT timeout=${timeoutMs}ms`);
            throw new MicromindError(`MicroMind Core did not respond within ${timeoutMs}ms`, { status: 504 });
        }
        console.error(`[micromind] ✗ role=${role} chatflow=${chatflowId} latency=${latency}ms NETWORK_ERROR ${err.message}`);
        throw new MicromindError(`MicroMind Core unreachable: ${err.message}`, { status: 502 });
    } finally {
        clearTimeout(timer);
    }

    const latency = Date.now() - started;

    if (!response.ok) {
        let errBody = '';
        try { errBody = await response.text(); } catch (_) { /* empty */ }
        console.error(`[micromind] ✗ role=${role} chatflow=${chatflowId} latency=${latency}ms status=${response.status} body=${truncate(errBody, 500)}`);

        // Reverse-proxy 504s (nginx / ALB in front of MicroMind) typically respond
        // with an HTML error page. Surface a clean message instead of raw markup.
        const bodyLooksHtml = typeof errBody === 'string' && errBody.trim().startsWith('<');
        if (response.status === 504 || bodyLooksHtml) {
            throw new MicromindError(
                'Upstream gateway timed out. Raise the reverse-proxy idle timeout in front of MicroMind Core.',
                { status: 504, upstreamStatus: response.status, upstreamBody: null }
            );
        }

        throw new MicromindError(`MicroMind Core returned ${response.status}`, {
            status: response.status,
            upstreamStatus: response.status,
            upstreamBody: errBody,
        });
    }

    let result;
    try {
        result = await response.json();
    } catch (err) {
        console.error(`[micromind] ✗ role=${role} chatflow=${chatflowId} latency=${latency}ms INVALID_JSON ${err.message}`);
        throw new MicromindError('MicroMind Core returned invalid JSON', { status: 502 });
    }

    const textLen = (result.text || result.answer || result.response || '').length;
    const artifactCount = Array.isArray(result.artifacts) ? result.artifacts.length : 0;
    console.log(`[micromind] ✓ role=${role} chatflow=${chatflowId} latency=${latency}ms status=200 textLen=${textLen} artifacts=${artifactCount} preview="${truncate(result.text || result.answer || '', 200)}"`);

    return result;
}

async function fetchImage({ role, filename, chatId }) {
    if (!config.isConfigured()) {
        throw new MicromindError('MicroMind Core not configured', { status: 503 });
    }

    const chatflowId = config.getChatflowId(role);
    if (!chatflowId) {
        throw new MicromindError(`No chatflow registered for role "${role}"`, { status: 503 });
    }

    // Base host without the /api/v1/prediction suffix for non-prediction endpoints.
    const hostRoot = config.baseUrl.replace(/\/api\/v1\/prediction$/, '');

    // Ordered fallback list — first hit wins. Covers the upload endpoints across
    // MicroMind Core host variants.
    const urlPatterns = [
        chatId ? `${hostRoot}/api/v1/get-upload-file?chatflowId=${chatflowId}&chatId=${chatId}&fileName=${filename}` : null,
        `${hostRoot}/api/v1/get-upload-file?chatflowId=${chatflowId}&chatId=preview&fileName=${filename}`,
        `${hostRoot}/api/v1/chatflows/${chatflowId}/uploads/${filename}`,
        `${hostRoot}/api/v1/public-chatflows/${chatflowId}/uploads/${filename}`,
        `${hostRoot}/api/v1/openai-assistants-file/${filename}`,
        `${hostRoot}/uploads/${filename}`,
        `${hostRoot}/uploads/${chatflowId}/${filename}`,
    ].filter(Boolean);

    console.log(`[micromind] image fetch role=${role} chatflow=${chatflowId} file=${filename} chatId=${chatId || 'none'} patterns=${urlPatterns.length}`);

    for (let i = 0; i < urlPatterns.length; i++) {
        const imageUrl = urlPatterns[i];
        try {
            const r = await fetch(imageUrl, {
                headers: { 'Authorization': `Bearer ${config.bearerToken}` },
            });
            const ct = r.headers.get('content-type') || '';
            if (r.ok && ct.startsWith('image/')) {
                console.log(`[micromind] image fetch ✓ pattern=${i} url=${imageUrl} ct=${ct}`);
                const arrayBuffer = await r.arrayBuffer();
                return { buffer: Buffer.from(arrayBuffer), contentType: ct };
            }
        } catch (err) {
            // try next pattern
        }
    }

    console.warn(`[micromind] image fetch ✗ all ${urlPatterns.length} patterns failed for file=${filename}`);
    throw new MicromindError('Image not found on MicroMind Core', { status: 404 });
}

module.exports = {
    callChatflow,
    fetchImage,
    MicromindError,
};
