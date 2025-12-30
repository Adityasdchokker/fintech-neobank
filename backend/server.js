const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import routes
const authRoutes = require('./api/routes/auth');
const kycRoutes = require('./api/routes/kyc');
const accountRoutes = require('./api/routes/accounts');
const transactionRoutes = require('./api/routes/transactions');
const upiRoutes = require('./api/routes/upi');
const paymentRoutes = require('./api/routes/payments');
const cardRoutes = require('./api/routes/cards');
const investmentRoutes = require('./api/routes/investments');
const analyticsRoutes = require('./api/routes/analytics');
const notificationRoutes = require('./api/routes/notifications');
const supportRoutes = require('./api/routes/support');

// Import middleware
const errorHandler = require('./api/middleware/errorHandler');
const { authenticate } = require('./api/middleware/auth');
const auditLogger = require('./api/middleware/auditLogger');

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'NeoBank API',
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/kyc', authenticate, kycRoutes);
app.use('/api/accounts', authenticate, accountRoutes);
app.use('/api/transactions', authenticate, transactionRoutes);
app.use('/api/upi', authenticate, upiRoutes);
app.use('/api/payments', authenticate, paymentRoutes);
app.use('/api/cards', authenticate, cardRoutes);
app.use('/api/investments', authenticate, investmentRoutes);
app.use('/api/analytics', authenticate, analyticsRoutes);
app.use('/api/notifications', authenticate, notificationRoutes);
app.use('/api/support', authenticate, supportRoutes);

// Audit logging middleware (after routes)
app.use(auditLogger);

// Error handling middleware (must be last)
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 NeoBank API Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔐 Security: Enabled`);
  console.log(`📝 Logging: ${process.env.LOG_LEVEL || 'info'}`);
  console.log(`👨‍💻 Developed by: Aditya Kumar`);
});

module.exports = app;

