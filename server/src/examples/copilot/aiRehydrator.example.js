/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control rehydrator. NOT wired into the build.
 * Resolves BOTH customer and user UUIDs to names (the template's shipped
 * aiRehydrator.js resolves users only). Requires a `customer` Prisma model.
 * ───────────────────────────────────────────────────────────────────────── */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const UUID_REGEX = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

async function buildNameMap(uuids) {
    if (!uuids || uuids.length === 0) return new Map();
    const unique = [...new Set(uuids)];
    const [customers, users] = await Promise.all([
        prisma.customer.findMany({ where: { id: { in: unique } }, select: { id: true, name: true } }),
        prisma.user.findMany({ where: { id: { in: unique } }, select: { id: true, displayName: true } }),
    ]);
    const map = new Map();
    for (const c of customers) if (c.name) map.set(c.id.toLowerCase(), c.name);
    for (const u of users) if (u.displayName) map.set(u.id.toLowerCase(), u.displayName);
    return map;
}

function applyMap(text, nameMap) {
    if (typeof text !== 'string' || !text) return text;
    return text.replace(UUID_REGEX, (m) => nameMap.get(m.toLowerCase()) || m);
}

module.exports = { buildNameMap, applyMap };
