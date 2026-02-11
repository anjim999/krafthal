require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createProxyMiddleware, fixRequestBody } = require('http-proxy-middleware');
const logger = require('./utils/logger');
const { apiLimiter, authLimiter } = require('./middlewares/rateLimiter');
const { authMiddleware } = require('./middlewares/auth');
const { redisCache, invalidateRedisCache } = require('./utils/redis.util');

const app = express();

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(morgan('short'));

// apply rate limiter to all routes
app.use(apiLimiter);

// health check
app.get('/health', (req, res) => {
  res.json({
    service: 'KraftCal Gateway',
    status: 'OK',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

const CORE_URL = process.env.CORE_SERVICE_URL || 'http://127.0.0.1:3000';

// public routes

// register
app.post('/users', (req, res, next) => {
  logger.info(`Registration attempt: ${req.body.email}`);
  next();
}, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  on: { proxyReq: fixRequestBody },
}));

// login - stricter rate limit
app.post('/users/login', authLimiter, (req, res, next) => {
  logger.info(`Login attempt: ${req.body.email}`);
  next();
}, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  on: { proxyReq: fixRequestBody },
}));

app.post('/users/forgot-password', authLimiter, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  on: { proxyReq: fixRequestBody },
}));

app.post('/users/reset-password', createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  on: { proxyReq: fixRequestBody },
}));

app.get('/users/:id', createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
}));

// protected routes - auth required

// list meetings
app.get('/meetings', authMiddleware, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
}));

// get single meeting
app.get('/meetings/:id', authMiddleware, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
}));

// creating a meeting clears the cache
app.post('/meetings', authMiddleware, async (req, res, next) => {
  logger.info(`Creating meeting: "${req.body.title}" by user ${req.headers['x-user-id']}`);
  await invalidateRedisCache('/meetings');
  next();
}, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  on: { proxyReq: fixRequestBody },
}));

app.put('/meetings/:id', authMiddleware, async (req, res, next) => {
  logger.info(`Updating meeting: ${req.params.id} by user ${req.headers['x-user-id']}`);
  await invalidateRedisCache('/meetings');
  next();
}, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  on: { proxyReq: fixRequestBody },
}));

app.delete('/meetings/:id', authMiddleware, async (req, res, next) => {
  logger.info(`Deleting meeting: ${req.params.id} by user ${req.headers['x-user-id']}`);
  await invalidateRedisCache('/meetings');
  next();
}, createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
}));

// 404 fallback
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found on gateway`,
  });
});

// error handler
app.use((err, req, res, next) => {
  logger.error(`Gateway error: ${err.message}`);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal gateway error',
  });
});

// start
const PORT = process.env.GATEWAY_PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Gateway running on port ${PORT}`);
  logger.info(`Proxying to core service at ${CORE_URL}`);
});
