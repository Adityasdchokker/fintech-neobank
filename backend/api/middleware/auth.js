const jwt = require('jsonwebtoken');
const { query } = require('../../config/database');
const { cache } = require('../../config/redis');
const logger = require('../../utils/logger');

/**
 * Authenticate user via JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const token = authHeader.substring(7);
    
    // Check if token is blacklisted
    const isBlacklisted = await cache.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: 'Token has been revoked'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const userResult = await query(
      'SELECT id, email, phone, kyc_status, status FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = userResult.rows[0];

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is suspended or closed'
      });
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      phone: user.phone,
      kycStatus: user.kyc_status
    };

    // Update last activity
    await query(
      'UPDATE sessions SET last_activity = CURRENT_TIMESTAMP WHERE token = $1',
      [token]
    );

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    logger.error('Authentication error', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

/**
 * Check if user has completed KYC
 */
const requireKYC = (req, res, next) => {
  if (req.user.kycStatus !== 'verified') {
    return res.status(403).json({
      success: false,
      message: 'KYC verification required'
    });
  }
  next();
};

/**
 * Check if user has transaction PIN set
 */
const requireTransactionPIN = async (req, res, next) => {
  try {
    const result = await query(
      'SELECT transaction_pin_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0 || !result.rows[0].transaction_pin_hash) {
      return res.status(403).json({
        success: false,
        message: 'Transaction PIN not set'
      });
    }

    req.user.hasTransactionPIN = true;
    next();
  } catch (error) {
    logger.error('Transaction PIN check error', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

module.exports = {
  authenticate,
  requireKYC,
  requireTransactionPIN
};

