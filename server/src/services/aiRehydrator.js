/**
 * PII rehydration for AI responses (Co-Pilot proposals + chat).
 *
 * AI agents are often shown UUIDs rather than names (privacy-by-design via
 * sanitized DB views), producing output like "User a65f6ac5-… closed 4 items".
 * This module scans text for UUIDs, looks them up against the template's `User`
 * table in a single round-trip, and substitutes matches with `displayName`.
 * Lookups are scoped to the caller's organizationId — names never leak across
 * tenants. Unrecognized UUIDs are left untouched so we never mis-label them.
 *
 * Add more entity lookups in buildNameMap() as your domain grows (e.g. customers).
 */

const { getPrisma } = require('../sdk/database/client');
const prisma = getPrisma();

const UUID_REGEX = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

// Chat response text fields to rehydrate in place.
const CHAT_TEXT_FIELDS = ['text', 'answer', 'response'];

function extractUuids(text) {
    if (typeof text !== 'string' || !text) return [];
    const m = text.match(UUID_REGEX);
    return m ? m.map(s => s.toLowerCase()) : [];
}

async function buildNameMap(uuids, organizationId) {
    if (!uuids || uuids.length === 0) return new Map();
    // Tenant isolation: only resolve names of users in the caller's organization.
    // Without an org context we resolve nothing rather than leak names across tenants.
    if (!organizationId) return new Map();
    const unique = [...new Set(uuids)];
    const users = await prisma.user.findMany({
        where: {
            id: { in: unique },
            memberships: { some: { organizationId } },
        },
        select: { id: true, displayName: true },
    });
    const map = new Map();
    for (const u of users) {
        if (u.displayName) map.set(u.id.toLowerCase(), u.displayName);
    }
    return map;
}

function applyMap(text, nameMap) {
    if (typeof text !== 'string' || !text) return text;
    return text.replace(UUID_REGEX, (match) => nameMap.get(match.toLowerCase()) || match);
}

// Rehydrate an array of strings in one DB round-trip. Returns a parallel array
// with substitutions applied. Strings without UUIDs pass through unchanged.
// organizationId scopes the lookup to the caller's tenant (required to resolve).
async function rehydrateStrings(strings, organizationId) {
    const allUuids = [];
    for (const s of strings) allUuids.push(...extractUuids(s));
    if (allUuids.length === 0) return { values: strings, found: 0, replaced: 0 };

    const map = await buildNameMap(allUuids, organizationId);
    const values = strings.map(s => applyMap(s, map));
    return { values, found: new Set(allUuids).size, replaced: map.size };
}

// In-place rehydration for chat-style response objects.
async function rehydrateResponse(result, organizationId) {
    if (!result || typeof result !== 'object') return { found: 0, replaced: 0 };
    const inputs = CHAT_TEXT_FIELDS.map(f => typeof result[f] === 'string' ? result[f] : '');
    const { values, found, replaced } = await rehydrateStrings(inputs, organizationId);
    CHAT_TEXT_FIELDS.forEach((f, i) => {
        if (typeof result[f] === 'string' && result[f] !== values[i]) {
            result[f] = values[i];
        }
    });
    return { found, replaced };
}

module.exports = { rehydrateResponse, rehydrateStrings, extractUuids, buildNameMap, applyMap };
