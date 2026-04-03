const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const errorHandler = require('./middleware/errorHandler');
const ApiError = require('./utils/ApiError');

// Route imports
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const recordRoutes = require('./modules/records/record.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

// ── Express App ──────────────────────────────────────────────────────

const app = express();

// ── Global Middleware ─────────────────────────────────────────────────

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (skip in test environment)
if (config.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

const authLimiter = rateLimit({
  windowMs: config.rateLimit.authWindowMs,
  max: config.rateLimit.authMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

// ── Health Check ──────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Zorvyn Finance API is running',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// ── API Routes ────────────────────────────────────────────────────────

if (config.nodeEnv !== 'test') {
  app.use('/api/auth/login', authLimiter);
}
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── 404 Handler ───────────────────────────────────────────────────────

app.use((req, res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
});

// ── Global Error Handler ──────────────────────────────────────────────

app.use(errorHandler);

// ── Server Start ────────────────────────────────────────────────────

if (config.nodeEnv !== 'test') {
  app.listen(config.port, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║       Zorvyn Finance API Server              ║
║──────────────────────────────────────────────║
║  Environment : ${config.nodeEnv.padEnd(29)}║
║  Port        : ${String(config.port).padEnd(29)}║
║  API Base    : http://localhost:${config.port}/api${''.padEnd(11)}║
╚══════════════════════════════════════════════╝
    `);
  });
}

module.exports = app;
