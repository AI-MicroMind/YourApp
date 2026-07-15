/* ─────────────────────────────────────────────────────────────────────────
 * REFERENCE ONLY — Credit Control legacy Q&A endpoint. NOT wired.
 *
 * The original POST /api/v1/ai/chat handler: hardcoded pattern-matching against
 * the CC domain (visits / collections / team / risk) using Prisma models
 * (visitLog, customer, user) that don't exist in the template. Modern Report Bot
 * uses MicroMind chatflows instead (see sendE2BMessage in controllers/aiController.js)
 * — this is kept only to show how a fully-local, no-AI fallback could be written.
 * ───────────────────────────────────────────────────────────────────────── */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const sendMessage = async (req, res) => {
    try {
        const { sessionId, message } = req.body;
        const lowerMsg = (message || '').toLowerCase();

        const getToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
        const getWeekStart = () => { const d = new Date(); d.setDate(d.getDate() - 7); d.setHours(0, 0, 0, 0); return d; };

        let aiResponseText = "I can help with Visits, Collections, Team Performance, and High Risk Accounts.";

        // 1. VISITS
        if (lowerMsg.includes('visit')) {
            if (lowerMsg.includes('today') || lowerMsg.includes('how many')) {
                const visits = await prisma.visitLog.count({ where: { logTimestamp: { gte: getToday() } } });
                aiResponseText = `There have been **${visits}** visits recorded today.`;
            } else if (lowerMsg.includes('failed')) {
                const failed = await prisma.visitLog.count({
                    where: { logTimestamp: { gte: getWeekStart() }, outcomeStatus: { in: ['CLIENT_UNAVAILABLE', 'FAILURE_NO_CONTACT'] } },
                });
                aiResponseText = `In the last 7 days, there were **${failed}** failed visits.`;
            }
        }
        // 2. COLLECTIONS
        else if (lowerMsg.includes('collection') || lowerMsg.includes('revenue')) {
            const r = await prisma.visitLog.aggregate({
                _sum: { collectedAmount: true },
                where: { outcomeStatus: 'SUCCESS_PAYMENT', logTimestamp: { gte: getToday() } },
            });
            aiResponseText = `Total collections today: **${Number(r._sum.collectedAmount || 0).toLocaleString()}**.`;
        }
        // 3. HIGH RISK
        else if (lowerMsg.includes('risk') || lowerMsg.includes('high')) {
            const count = await prisma.customer.count({
                where: { OR: [{ legalStatus: { not: 'NORMAL' } }, { evaluationRating: 'C' }] },
            });
            aiResponseText = `There are **${count}** high-risk customers identified.`;
        }

        res.json({ sessionId, aiMessage: { sender: 'ai', content: aiResponseText } });
    } catch (error) {
        console.error('Error in legacy Q&A:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { sendMessage };
