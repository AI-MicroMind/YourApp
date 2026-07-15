const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config();

// Fail fast on a missing/weak JWT secret — otherwise every login/verify would
// throw at runtime. Generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
if (process.env.NODE_ENV !== 'test') {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
        console.error('❌ JWT_SECRET is missing or shorter than 32 characters.');
        console.error('   Set it in server/.env (see server/.env.example).');
        process.exit(1);
    }
}

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: honor CORS_ORIGIN (comma-separated list, or * for any origin).
// Defaults to the Vite dev client.
const corsOrigin = process.env.CORS_ORIGIN === '*'
    ? true
    : (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(o => o.trim());

// Middleware
// crossOriginResourcePolicy relaxed so the AI image proxy responses can be
// embedded by the client app when it runs on a different origin.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
const { version: API_VERSION } = require('../package.json');
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'YourApp by MicroMind API',
        version: API_VERSION
    });
});

// API Routes
const authRoutes = require('./routes/auth');
const appRoutes = require('./routes/app');
const organizationRoutes = require('./routes/organization');
app.use('/api/auth', authRoutes);
app.use('/api/app', appRoutes);
app.use('/api/organization', organizationRoutes);
const dashboardRoutes = require('./routes/dashboards');
app.use('/api/dashboards', dashboardRoutes);
// AI proxies are rate-limited (per IP, in-memory) — they spend upstream AI credits.
const { apiRateLimit } = require('./sdk');
const aiRoutes = require('./routes/ai');
app.use('/api/v1/ai', apiRateLimit(), aiRoutes);
const copilotRoutes = require('./routes/copilot');
app.use('/api/v1/copilot', apiRateLimit(), copilotRoutes);

// Placeholder routes
app.get('/api', (req, res) => {
    res.json({
        message: 'YourApp by MicroMind API',
        version: API_VERSION,
        endpoints: {
            health: '/api/health',
            auth: '/api/auth/*',
            app: '/api/app/*',
            organization: '/api/organization/*',
            dashboards: '/api/dashboards/*',
            ai: '/api/v1/ai/*'
        }
    });
});

// 404 + central error handling (SDK: consistent envelope, Prisma/JWT mapping).
const { errorHandler, notFoundHandler } = require('./sdk');
app.use(notFoundHandler);
app.use(errorHandler);

// Validate MicroMind Core connection config at boot (logs OK/WARN, never throws)
require('./config/micromind').validateOnBoot();

// Start server
app.listen(PORT, () => {
    console.log('');
    console.log('🚀 YourApp by MicroMind Server');
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
    console.log('');
});

module.exports = app;
