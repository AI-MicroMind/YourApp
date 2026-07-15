// Dashboard controller — the AI dashboard builder.
//
// A dashboard holds Cards. Each card is created from a natural-language question:
// generateQuery asks MicroMind (config/micromind.js → the dashboard's `scope` role)
// for SQL, stores it as a Card; renderDashboard executes each card's SQL READ-ONLY
// (guarded by the SDK validateSQLQuery — SELECT only) and returns the rows for the
// frontend SmartChart to plot.
//
// Multi-tenant: every query is scoped by req.user.organizationId. Ownership is
// req.user.id; isPublic dashboards are readable by anyone in the org.

const { getPrisma } = require('../sdk/database/client');
const prisma = getPrisma();
const micromind = require('../services/micromindService');
const { validateSQLQuery } = require('../sdk/validators/sql');

// Generic scope. A scope is a MicroMind chatflow role (config/micromind.js).
// 'default' → the default chatflow. Register more scopes to add dashboard agents.
const VALID_DASHBOARD_SCOPES = ['default'];

// GET /api/dashboards/my-dashboards
const getMyDashboards = async (req, res) => {
    try {
        const { id: userId, organizationId } = req.user;
        const { search } = req.query;

        const where = { organizationId, userId };
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }

        const dashboards = await prisma.dashboard.findMany({
            where,
            include: { _count: { select: { cards: true } } },
            orderBy: { createdAt: 'desc' },
        });
        res.json(dashboards);
    } catch (error) {
        console.error('Error fetching dashboards:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// POST /api/dashboards
const createDashboard = async (req, res) => {
    try {
        const { id: userId, organizationId } = req.user;
        const { title, description, scope, isPublic, refreshInterval } = req.body;

        if (!title) return res.status(400).json({ message: 'Title is required' });
        const scopeValue = scope || 'default';

        const dashboard = await prisma.dashboard.create({
            data: {
                organizationId,
                userId,
                title,
                description,
                scope: scopeValue,
                isPublic: isPublic === true || isPublic === 'true',
                refreshInterval: refreshInterval ? parseInt(refreshInterval, 10) : null,
            },
        });
        console.log(`[dashboard] created id=${dashboard.id} scope=${scopeValue} org=${organizationId}`);
        res.status(201).json(dashboard);
    } catch (error) {
        console.error('[dashboard] create error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /api/dashboards/built-in/:role — org-scoped built-in singleton (none shipped by default).
const getBuiltInDashboard = async (req, res) => {
    try {
        const { organizationId } = req.user;
        const { role } = req.params;

        const dashboard = await prisma.dashboard.findFirst({
            where: { scope: role, isBuiltIn: true, organizationId },
            include: { cards: { orderBy: { position: 'asc' } } },
        });
        if (!dashboard) {
            return res.status(404).json({ message: `Built-in dashboard for role "${role}" not found.` });
        }
        res.json(dashboard);
    } catch (error) {
        console.error('[dashboard] built-in fetch error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /api/dashboards/:id
const getDashboard = async (req, res) => {
    try {
        const { id } = req.params;
        const { id: userId, organizationId } = req.user;

        const dashboard = await prisma.dashboard.findFirst({
            where: { id, organizationId },
            include: { cards: { orderBy: { position: 'asc' } } },
        });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (dashboard.userId !== userId && !dashboard.isPublic) {
            return res.status(403).json({ message: 'Access denied' });
        }
        res.json(dashboard);
    } catch (error) {
        console.error('Error fetching dashboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// PUT /api/dashboards/:id
const updateDashboard = async (req, res) => {
    try {
        const { id } = req.params;
        const { id: userId, organizationId } = req.user;
        const { title, description, scope, isPublic, refreshInterval } = req.body;

        const existing = await prisma.dashboard.findFirst({ where: { id, organizationId } });
        if (!existing) return res.status(404).json({ message: 'Dashboard not found' });
        if (existing.isBuiltIn) return res.status(403).json({ message: 'Built-in dashboards cannot be edited' });
        if (existing.userId !== userId) return res.status(403).json({ message: 'Access denied' });

        const updated = await prisma.dashboard.update({
            where: { id },
            data: {
                title,
                description,
                ...(scope !== undefined ? { scope } : {}),
                isPublic: isPublic === true || isPublic === 'true',
                refreshInterval: refreshInterval ? parseInt(refreshInterval, 10) : null,
            },
        });
        res.json(updated);
    } catch (error) {
        console.error('[dashboard] update error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// DELETE /api/dashboards/:id
const deleteDashboard = async (req, res) => {
    try {
        const { id } = req.params;
        const { id: userId, organizationId } = req.user;

        const dashboard = await prisma.dashboard.findFirst({ where: { id, organizationId } });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (dashboard.isBuiltIn) return res.status(403).json({ message: 'Built-in dashboards cannot be deleted' });
        if (dashboard.userId !== userId) return res.status(403).json({ message: 'Access denied' });

        await prisma.dashboard.delete({ where: { id } });
        res.json({ message: 'Dashboard deleted successfully' });
    } catch (error) {
        console.error('Error deleting dashboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// POST /api/dashboards/:id/cards — generate a chart card from a natural-language question.
const generateQuery = async (req, res) => {
    try {
        const { id } = req.params;
        const { question } = req.body;
        const { id: userId, organizationId } = req.user;

        if (!question || !question.trim()) {
            return res.status(400).json({ message: 'Question is required' });
        }

        const dashboard = await prisma.dashboard.findFirst({ where: { id, organizationId } });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (!dashboard.isBuiltIn && dashboard.userId !== userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const role = dashboard.scope || 'default';
        console.log(`[dashboard] generateQuery id=${id} scope=${role} qLen=${question.length}`);

        const data = await micromind.callChatflow({ role, question });

        // The Dashboard Generator chatflow may return {query}/{sql}/{generatedQuery}/{text}.
        const query = data.query || data.sql || data.generatedQuery || data.text || (typeof data === 'string' ? data : null);
        const chartType = data.chartType || data.visualization || 'BAR';
        const suggestedTitle = data.title || data.suggestedTitle;

        if (!query) {
            return res.status(422).json({ message: 'AI service returned no query.', debug: data });
        }

        const card = await prisma.card.create({
            data: {
                dashboardId: id,
                organizationId,
                title: suggestedTitle || question,
                question,
                query: typeof query === 'string' ? query : JSON.stringify(query),
                chartType: chartType || 'BAR',
                position: await prisma.card.count({ where: { dashboardId: id } }),
            },
        });
        console.log(`[dashboard] card created id=${card.id} chartType=${card.chartType}`);
        res.json(card);
    } catch (error) {
        if (error.name === 'MicromindError') {
            return res.status(error.status).json({
                message: error.message,
                upstreamStatus: error.upstreamStatus,
                upstreamBody: error.upstreamBody,
            });
        }
        console.error('[dashboard] generateQuery error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// POST /api/dashboards/:id/render — execute each card's SQL READ-ONLY and return rows.
const renderDashboard = async (req, res) => {
    try {
        const { id } = req.params;
        const { id: userId, organizationId } = req.user;

        const dashboard = await prisma.dashboard.findFirst({
            where: { id, organizationId },
            include: { cards: true },
        });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (dashboard.userId !== userId && !dashboard.isPublic) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const results = await Promise.all(dashboard.cards.map(async (card) => {
            try {
                // Strip JSON-stringification artifacts the AI sometimes adds.
                let cleanQuery = card.query;
                if (typeof cleanQuery === 'string') {
                    if (cleanQuery.startsWith('"') && cleanQuery.endsWith('"')) cleanQuery = cleanQuery.slice(1, -1);
                    cleanQuery = cleanQuery.replace(/\\"/g, '"').trim().replace(/;$/, '');
                }

                // SAFETY: only allow a single read-only SELECT that is tenant-scoped.
                // Rejects DDL/DML/multi-statement AND queries missing an organizationId
                // filter (AI-generated SQL must never read across tenants).
                const verdict = validateSQLQuery(cleanQuery, { requireTenantScope: true });
                if (!verdict.valid) {
                    console.warn(`[dashboard] card ${card.id} blocked by SQL guard: ${verdict.error}`);
                    return { cardId: card.id, error: verdict.error };
                }

                const rawResult = await prisma.$queryRawUnsafe(cleanQuery);
                // Serialize BigInt → string for JSON.
                const data = JSON.parse(JSON.stringify(rawResult, (k, v) => (typeof v === 'bigint' ? v.toString() : v)));

                return { cardId: card.id, data, config: { title: card.title, chartType: card.chartType } };
            } catch (err) {
                console.error(`[dashboard] render card ${card.id} error:`, err.message);
                return { cardId: card.id, error: err.message };
            }
        }));

        res.json(results);
    } catch (error) {
        console.error('Error rendering dashboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// PATCH /api/dashboards/:id/layout
const updateLayout = async (req, res) => {
    try {
        const { id } = req.params;
        const { cards } = req.body; // [{ id, x, y, w, h }]
        const { id: userId, organizationId } = req.user;

        const dashboard = await prisma.dashboard.findFirst({ where: { id, organizationId } });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (!dashboard.isBuiltIn && dashboard.userId !== userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // updateMany scoped by dashboardId: card ids that belong to another
        // dashboard/org are silently ignored instead of mutated.
        await prisma.$transaction(
            (cards || []).map(card =>
                prisma.card.updateMany({
                    where: { id: card.id, dashboardId: id },
                    data: { x: card.x, y: card.y, width: card.w, height: card.h },
                })
            )
        );
        res.json({ message: 'Layout updated' });
    } catch (error) {
        console.error('Error updating layout:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// PATCH /api/dashboards/:id/cards/:cardId
const updateCard = async (req, res) => {
    try {
        const { id, cardId } = req.params;
        const { title } = req.body;
        const { id: userId, organizationId } = req.user;

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ message: 'Title is required' });
        }

        const dashboard = await prisma.dashboard.findFirst({ where: { id, organizationId } });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (!dashboard.isBuiltIn && dashboard.userId !== userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const card = await prisma.card.findFirst({ where: { id: cardId, dashboardId: id } });
        if (!card) return res.status(404).json({ message: 'Card not found' });

        const updated = await prisma.card.update({ where: { id: cardId }, data: { title: title.trim() } });
        res.json(updated);
    } catch (error) {
        console.error('[dashboard] updateCard error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// DELETE /api/dashboards/:id/cards/:cardId
const deleteCard = async (req, res) => {
    try {
        const { id, cardId } = req.params;
        const { id: userId, organizationId } = req.user;

        const dashboard = await prisma.dashboard.findFirst({ where: { id, organizationId } });
        if (!dashboard) return res.status(404).json({ message: 'Dashboard not found' });
        if (!dashboard.isBuiltIn && dashboard.userId !== userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const card = await prisma.card.findFirst({ where: { id: cardId, dashboardId: id } });
        if (!card) return res.status(404).json({ message: 'Card not found' });

        await prisma.card.delete({ where: { id: cardId } });
        res.status(204).send();
    } catch (error) {
        console.error('[dashboard] deleteCard error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    getMyDashboards,
    createDashboard,
    getDashboard,
    getBuiltInDashboard,
    updateDashboard,
    deleteDashboard,
    generateQuery,
    renderDashboard,
    updateLayout,
    updateCard,
    deleteCard,
};
