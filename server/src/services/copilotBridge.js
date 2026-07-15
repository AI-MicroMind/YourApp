/**
 * Co-Pilot bridge — validates a proposed action's payload against the registry,
 * resolves DB references, then runs the intent's handler. Generic and
 * registry-driven: with an empty registry (the default) every action returns an
 * "unknown intent" error, so the Co-Pilot is a safe pure-chat assistant until
 * you register intents in copilotIntentRegistry.js.
 *
 * See server/src/examples/copilot/ for a full reference implementation.
 */

const { getPrisma } = require('../sdk/database/client');
const prisma = getPrisma();
const { INTENT_REGISTRY } = require('./copilotIntentRegistry');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- schema validation ----------

function validateSchema(intentType, payload) {
    const def = INTENT_REGISTRY[intentType];
    if (!def) {
        return { ok: false, error: { key: 'copilot.errors.unknownIntent', params: { type: intentType } } };
    }

    const issues = [];
    for (const [field, rule] of Object.entries(def.schema || {})) {
        const value = payload?.[field];
        const isEmpty = value == null || value === '';

        if (isEmpty) {
            if (rule.required) issues.push({ field, reason: 'missing' });
            continue;
        }

        if (rule.type === 'uuid' && !UUID_RE.test(value)) {
            issues.push({ field, reason: 'not-a-uuid' });
        } else if (rule.type === 'yyyy-mm-dd' && !DATE_RE.test(value)) {
            issues.push({ field, reason: 'bad-date-format' });
        } else if (rule.type === 'enum' && !rule.values.includes(value)) {
            issues.push({ field, reason: 'not-in-allowed-set', allowed: rule.values });
        } else if (rule.type === 'number') {
            if (typeof value !== 'number' && Number.isNaN(Number(value))) {
                issues.push({ field, reason: 'not-a-number' });
            }
        } else if (rule.type === 'string') {
            if (typeof value !== 'string') {
                issues.push({ field, reason: 'not-a-string' });
            } else if (rule.maxLength && value.length > rule.maxLength) {
                issues.push({ field, reason: 'too-long', maxLength: rule.maxLength });
            }
        }
    }

    if (issues.length) {
        return { ok: false, error: { key: 'copilot.errors.invalidPayload', params: { issues } } };
    }
    return { ok: true };
}

// ---------- reference resolution ----------

// Maps a reference `table` to a "does this id exist?" resolver. Ships with the
// generic template models. Add your own (e.g. `item`, `customer`) as you add
// intents that reference them.
const REF_RESOLVERS = {
    user:         (id) => prisma.user.findUnique({ where: { id }, select: { id: true, role: true } }),
    organization: (id) => prisma.organization.findUnique({ where: { id }, select: { id: true } }),
};

async function resolveReferences(intentType, payload) {
    const def = INTENT_REGISTRY[intentType];
    if (!def?.references?.length) return { ok: true };

    for (const ref of def.references) {
        const id = payload[ref.field];
        if (!id) {
            if (ref.optional) continue;
            continue; // schema validation should have caught a missing required ref
        }
        const resolver = REF_RESOLVERS[ref.table];
        if (!resolver) {
            return { ok: false, error: { key: 'copilot.errors.unknownReferenceTable', params: { table: ref.table } } };
        }
        const exists = await resolver(id);
        if (!exists) {
            return {
                ok: false,
                error: { key: 'copilot.errors.referenceNotFound', params: { field: ref.field, table: ref.table, id } },
            };
        }
    }
    return { ok: true };
}

// ---------- in-process controller invocation ----------

// Minimal req/res shim so an intent handler can invoke an existing Express
// controller without an HTTP round-trip. Captures res.status()/res.json().
async function invokeController(handler, { user, body = {}, params = {}, query = {} }) {
    const fakeReq = { user, body, params, query };
    const captured = { status: 200, body: null };
    const fakeRes = {
        status(code) { captured.status = code; return fakeRes; },
        json(data) { captured.body = data; return fakeRes; },
        send(data) { captured.body = data; return fakeRes; },
    };
    await handler(fakeReq, fakeRes);
    return captured;
}

function isFailure(captured) {
    return captured.status >= 400;
}

function upstreamError(captured) {
    return {
        key: 'copilot.errors.upstream',
        params: {
            status: captured.status,
            message: captured.body?.message || captured.body?.error || 'Upstream error',
        },
    };
}

// ---------- public entrypoint ----------

async function executeIntent(intentType, payload, user) {
    // Whole-function try/catch so any unhandled error becomes a per-action failure
    // with a useful message rather than a top-level 500.
    try {
        const def = INTENT_REGISTRY[intentType];
        if (!def) {
            return { success: false, error: { key: 'copilot.errors.unknownIntent', params: { type: intentType } } };
        }

        // Defensive copy so handlers can't mutate the caller's payload.
        const safePayload = { ...(payload || {}) };

        const schemaResult = validateSchema(intentType, safePayload);
        if (!schemaResult.ok) return { success: false, error: schemaResult.error };

        const refResult = await resolveReferences(intentType, safePayload);
        if (!refResult.ok) return { success: false, error: refResult.error };

        if (typeof def.handler !== 'function') {
            return { success: false, error: { key: 'copilot.errors.unknownIntent', params: { type: intentType } } };
        }

        return await def.handler(safePayload, user);
    } catch (err) {
        console.error(`[copilot] bridge exception intent=${intentType}:`, err);
        return {
            success: false,
            error: { key: 'copilot.errors.bridgeException', params: { message: err?.message || String(err) } },
        };
    }
}

module.exports = {
    validateSchema,
    resolveReferences,
    executeIntent,
    invokeController,
    REF_RESOLVERS,
    INTENT_REGISTRY,
};
