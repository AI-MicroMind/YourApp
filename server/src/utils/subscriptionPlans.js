/**
 * Subscription Plans — usage/quota engine
 *
 * Plan definitions live in config/planConfig.js (the single source of truth).
 * This module DERIVES the flat table the usage/quota engine needs (storage in
 * bytes, one limits object per plan) — do not hand-edit plan values here.
 */

const { PLANS } = require('../config/planConfig');

const GB = 1024 * 1024 * 1024;

const SUBSCRIPTION_PLANS = Object.fromEntries(
    Object.entries(PLANS).map(([key, plan]) => [key, {
        name: plan.name,
        price: plan.price,
        currency: 'USD',
        interval: plan.billingPeriod || 'month',
        limits: {
            members: plan.limits.members,
            dashboards: plan.limits.dashboards,
            documents: plan.limits.documents,
            copilots: plan.limits.copilots,
            reports: plan.limits.reports ?? -1,
            chatMessages: plan.limits.chatMessages ?? -1,
            storage: plan.limits.storageGB === -1 ? -1 : plan.limits.storageGB * GB
        },
        features: plan.features
    }])
);

/**
 * Get usage statistics for an organization.
 * Counts current resource usage and compares against plan limits.
 * 
 * @param {PrismaClient} prisma - Prisma client instance
 * @param {string} organizationId - Organization ID
 * @returns {Object} Usage stats with current counts, limits, and percentages
 */
async function getUsageStats(prisma, organizationId) {
    // Get the subscription for this org
    const subscription = await prisma.subscription.findUnique({
        where: { organizationId }
    });

    const plan = subscription?.plan || 'FREE';
    const planConfig = SUBSCRIPTION_PLANS[plan] || SUBSCRIPTION_PLANS.FREE;

    // Count resources in parallel
    const [memberCount, dashboardCount, reportCount, documentCount, chatCount] = await Promise.all([
        prisma.organizationMember.count({ where: { organizationId } }),
        prisma.dashboard.count({ where: { organizationId } }),
        prisma.report.count({ where: { organizationId } }),
        prisma.document.count({ where: { organizationId } }),
        prisma.chatHistory.count({ where: { organizationId } })
    ]);

    // Calculate storage (sum of document sizes)
    const storageResult = await prisma.document.aggregate({
        where: { organizationId },
        _sum: { size: true }
    });
    const storageUsed = storageResult._sum.size || 0;

    // Build usage stats
    const buildStat = (current, limitKey) => {
        const limit = planConfig.limits[limitKey];
        const unlimited = limit === -1;
        return {
            current,
            limit: unlimited ? -1 : limit,
            percentage: unlimited ? 0 : (limit > 0 ? Math.round((current / limit) * 100) : 0),
            unlimited
        };
    };

    return {
        plan,
        planName: planConfig.name,
        price: planConfig.price,
        features: planConfig.features,
        stats: {
            members: buildStat(memberCount, 'members'),
            dashboards: buildStat(dashboardCount, 'dashboards'),
            documents: buildStat(documentCount, 'documents'),
            reports: buildStat(reportCount, 'reports'),
            storage: buildStat(storageUsed, 'storage'),
            chatMessages: buildStat(chatCount, 'chatMessages')
        }
    };
}

/**
 * Check if a resource quota would be exceeded.
 * 
 * @param {PrismaClient} prisma - Prisma client instance
 * @param {string} organizationId - Organization ID
 * @param {string} resource - Resource type (members, dashboards, etc.)
 * @returns {Object} { allowed: boolean, current: number, limit: number }
 */
async function checkQuota(prisma, organizationId, resource) {
    const usage = await getUsageStats(prisma, organizationId);
    const stat = usage.stats[resource];

    if (!stat) {
        return { allowed: true, current: 0, limit: -1 };
    }

    if (stat.unlimited) {
        return { allowed: true, current: stat.current, limit: -1 };
    }

    return {
        allowed: stat.current < stat.limit,
        current: stat.current,
        limit: stat.limit
    };
}

module.exports = {
    SUBSCRIPTION_PLANS,
    getUsageStats,
    checkQuota
};
