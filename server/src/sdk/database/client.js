/**
 * Shared PrismaClient singleton
 *
 * Every server module must obtain Prisma through getPrisma() instead of
 * instantiating its own PrismaClient — each instance owns a connection pool,
 * so per-module (or per-request) clients multiply DB connections for nothing.
 *
 * Lazy: the client is only constructed on first use, so scripts that merely
 * require the SDK barrel never touch the database.
 *
 * @module sdk/database/client
 */

let prismaInstance = null;

/**
 * Get the shared PrismaClient instance.
 * @returns {import('@prisma/client').PrismaClient}
 */
function getPrisma() {
    if (!prismaInstance) {
        const { PrismaClient } = require('@prisma/client');
        prismaInstance = new PrismaClient();
    }
    return prismaInstance;
}

module.exports = { getPrisma };
