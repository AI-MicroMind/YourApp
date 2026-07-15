/**
 * Plan Configuration
 *
 * SINGLE SOURCE OF TRUTH for subscription plan definitions (names, prices,
 * limits, features). The usage/quota engine (utils/subscriptionPlans.js)
 * derives its table from this file — edit plans HERE only.
 *
 * IMPORTANT: Adjust limits and pricing before launch.
 * A value of -1 means unlimited.
 */

const PLANS = {
    FREE: {
        name: 'Free',
        description: 'Get started with the basics',
        price: 0,
        billingPeriod: null,
        limits: {
            members: 3,
            storageGB: 1,
            copilots: 1,
            documents: 50,
            dashboards: 2,
            reports: 10,        // per month
            chatMessages: 50    // per month
        },
        features: [
            'Up to 3 team members',
            '1 GB storage',
            '1 AI Co-Pilot',
            'Basic analytics',
            'Email support'
        ],
        selfService: true
    },
    STARTER: {
        name: 'Starter',
        description: 'Perfect for small teams getting started',
        price: 0,
        billingPeriod: null,
        limits: {
            members: 5,
            storageGB: 5,
            copilots: 2,
            documents: 200,
            dashboards: 5,
            reports: 100,
            chatMessages: 500
        },
        features: [
            'Up to 5 team members',
            '5 GB storage',
            '2 AI Co-Pilots',
            'Advanced analytics',
            'Priority email support'
        ],
        selfService: true
    },
    PRO: {
        name: 'Professional',
        description: 'For growing teams that need more power',
        price: 29.99,
        billingPeriod: 'month',
        limits: {
            members: 25,
            storageGB: 50,
            copilots: 10,
            documents: -1,
            dashboards: -1,
            reports: -1,
            chatMessages: -1
        },
        features: [
            'Up to 25 team members',
            '50 GB storage',
            '10 AI Co-Pilots',
            'Unlimited documents & dashboards',
            'Custom integrations',
            'Priority support'
        ],
        selfService: false
    },
    ENTERPRISE: {
        name: 'Enterprise',
        description: 'For organizations that need everything',
        price: 99.99,
        billingPeriod: 'month',
        limits: {
            members: -1,
            storageGB: -1,
            copilots: -1,
            documents: -1,
            dashboards: -1,
            reports: -1,
            chatMessages: -1
        },
        features: [
            'Unlimited team members',
            'Unlimited storage',
            'Unlimited AI Co-Pilots',
            'Unlimited everything',
            'Custom integrations',
            'Dedicated account manager',
            'SLA & on-boarding support'
        ],
        selfService: false
    }
};

/**
 * Get plan config by plan key
 * @param {string} planKey - One of: FREE, STARTER, PRO, ENTERPRISE
 * @returns {object|null} Plan configuration or null if invalid
 */
function getPlan(planKey) {
    return PLANS[planKey?.toUpperCase()] || null;
}

/**
 * Check if a plan key is valid
 * @param {string} planKey
 * @returns {boolean}
 */
function isValidPlan(planKey) {
    return planKey?.toUpperCase() in PLANS;
}

/**
 * Check if a plan is self-service (instant activation)
 * @param {string} planKey
 * @returns {boolean}
 */
function isSelfServicePlan(planKey) {
    const plan = getPlan(planKey);
    return plan ? plan.selfService : false;
}

/**
 * Get all plans as an array (useful for API responses)
 * @returns {Array}
 */
function getAllPlans() {
    return Object.entries(PLANS).map(([key, plan]) => ({
        key,
        ...plan
    }));
}

module.exports = {
    PLANS,
    getPlan,
    isValidPlan,
    isSelfServicePlan,
    getAllPlans
};
