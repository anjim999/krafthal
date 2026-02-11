const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const userRoutes = require('./modules/user/routes/user.routes');
const meetingRoutes = require('./modules/meeting/routes/meeting.routes');
const errorHandler = require('./middlewares/error.middleware');

const app = express();

// middleware setup
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5000', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

// mount routes
app.use('/users', userRoutes);
app.use('/meetings', meetingRoutes);

// health check
app.get('/health', (req, res) => {
  res.json({
    service: 'KraftCal Core',
    status: 'OK',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// error handling
app.use(errorHandler);

module.exports = app;
