const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query, transaction } = require('../../config/database');
const { cache } = require('../../config/redis');
const { hash, verifyHash } = require('../../utils/encryption');
const { generateOTP, sendOTP } = require('../../utils/otp');
const logger = require('../../utils/logger');

/**
 * Register new user
 */
const register = async (req, res, next) => {
  try {
    const { email, phone, password, firstName, lastName, dateOfBirth } = req.body;

    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2',
      [email, phone]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email or phone'
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Create user
    const userId = uuidv4();
    await query(
      `INSERT INTO users (id, email, phone, password_hash, first_name, last_name, date_of_birth, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
      [userId, email, phone, passwordHash, firstName, lastName, dateOfBirth || null]
    );

    // Generate OTP for phone verification
    const otp = generateOTP();
    await sendOTP(phone, otp, 'verification');

    // Store OTP in database
    await query(
      `INSERT INTO otps (user_id, phone, otp_code, purpose, expires_at, created_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP + INTERVAL '10 minutes', CURRENT_TIMESTAMP)`,
      [userId, phone, otp, 'verification']
    );

    logger.info('User registered', { userId, email });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your phone number.',
      data: {
        userId,
        requiresVerification: true
      }
    });
  } catch (error) {
    logger.error('Registration error', error);
    next(error);
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { email, phone, password, deviceId, deviceInfo } = req.body;
    const identifier = email || phone;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/phone and password are required'
      });
    }

    // Get user
    const userResult = await query(
      'SELECT * FROM users WHERE email = $1 OR phone = $1',
      [identifier]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const user = userResult.rows[0];

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is suspended or closed'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if phone/email is verified
    if (!user.phone_verified || !user.email_verified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your phone number and email',
        requiresVerification: true
      });
    }

    // Generate tokens
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    // Store session
    const sessionId = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + parseInt(process.env.SESSION_TIMEOUT_HOURS) || 24);

    await query(
      `INSERT INTO sessions (id, user_id, token, refresh_token, device_id, device_info, ip_address, user_agent, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)`,
      [
        sessionId,
        user.id,
        token,
        refreshToken,
        deviceId || null,
        JSON.stringify(deviceInfo || {}),
        req.ip,
        req.headers['user-agent'],
        expiresAt
      ]
    );

    // Update last login
    await query(
      'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    // Register/update device
    if (deviceId) {
      await query(
        `INSERT INTO devices (user_id, device_id, device_name, device_type, os_type, os_version, app_version, is_active, last_used_at, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (device_id) DO UPDATE SET
         last_used_at = CURRENT_TIMESTAMP, is_active = TRUE`,
        [
          user.id,
          deviceId,
          deviceInfo?.deviceName || 'Unknown',
          deviceInfo?.deviceType || 'mobile',
          deviceInfo?.osType || 'unknown',
          deviceInfo?.osVersion || '',
          deviceInfo?.appVersion || ''
        ]
      );
    }

    logger.info('User logged in', { userId: user.id, email: user.email });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          firstName: user.first_name,
          lastName: user.last_name,
          kycStatus: user.kyc_status,
          biometricEnabled: user.biometric_enabled
        }
      }
    });
  } catch (error) {
    logger.error('Login error', error);
    next(error);
  }
};

/**
 * Verify OTP
 */
const verifyOTP = async (req, res, next) => {
  try {
    const { userId, phone, email, otp, purpose } = req.body;

    // Get OTP record
    const otpResult = await query(
      `SELECT * FROM otps 
       WHERE (user_id = $1 OR phone = $2 OR email = $3) 
       AND otp_code = $4 
       AND purpose = $5 
       AND verified = FALSE 
       AND expires_at > CURRENT_TIMESTAMP
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId || null, phone || null, email || null, otp, purpose]
    );

    if (otpResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    const otpRecord = otpResult.rows[0];

    // Mark OTP as verified
    await query(
      'UPDATE otps SET verified = TRUE WHERE id = $1',
      [otpRecord.id]
    );

    // Update user verification status
    if (purpose === 'verification') {
      if (phone) {
        await query(
          'UPDATE users SET phone_verified = TRUE WHERE id = $1',
          [otpRecord.user_id]
        );
      }
      if (email) {
        await query(
          'UPDATE users SET email_verified = TRUE WHERE id = $1',
          [otpRecord.user_id]
        );
      }
    }

    logger.info('OTP verified', { userId: otpRecord.user_id, purpose });

    res.json({
      success: true,
      message: 'OTP verified successfully'
    });
  } catch (error) {
    logger.error('OTP verification error', error);
    next(error);
  }
};

/**
 * Resend OTP
 */
const resendOTP = async (req, res, next) => {
  try {
    const { userId, phone, email, purpose } = req.body;

    // Generate new OTP
    const otp = generateOTP();
    await sendOTP(phone || email, otp, purpose);

    // Store OTP
    await query(
      `INSERT INTO otps (user_id, phone, email, otp_code, purpose, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP + INTERVAL '10 minutes', CURRENT_TIMESTAMP)`,
      [userId || null, phone || null, email || null, otp, purpose]
    );

    res.json({
      success: true,
      message: 'OTP sent successfully'
    });
  } catch (error) {
    logger.error('Resend OTP error', error);
    next(error);
  }
};

/**
 * Biometric login
 */
const biometricLogin = async (req, res, next) => {
  try {
    const { deviceId, biometricData, deviceInfo } = req.body;

    if (!deviceId || !biometricData) {
      return res.status(400).json({
        success: false,
        message: 'Device ID and biometric data are required'
      });
    }

    // Get device and user
    const deviceResult = await query(
      `SELECT d.*, u.* FROM devices d
       JOIN users u ON d.user_id = u.id
       WHERE d.device_id = $1 AND d.is_trusted = TRUE AND d.is_active = TRUE`,
      [deviceId]
    );

    if (deviceResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Device not registered or not trusted'
      });
    }

    const device = deviceResult.rows[0];
    const user = deviceResult.rows[0];

    // Verify biometric (in production, use proper biometric verification)
    // For now, we'll just check if device is trusted

    // Generate tokens
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    // Store session
    const sessionId = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + parseInt(process.env.SESSION_TIMEOUT_HOURS) || 24);

    await query(
      `INSERT INTO sessions (id, user_id, token, refresh_token, device_id, device_info, ip_address, user_agent, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)`,
      [
        sessionId,
        user.id,
        token,
        refreshToken,
        deviceId,
        JSON.stringify(deviceInfo || {}),
        req.ip,
        req.headers['user-agent'],
        expiresAt
      ]
    );

    // Update last login and device
    await query(
      'UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    await query(
      'UPDATE devices SET last_used_at = CURRENT_TIMESTAMP WHERE device_id = $1',
      [deviceId]
    );

    logger.info('Biometric login successful', { userId: user.id });

    res.json({
      success: true,
      message: 'Biometric login successful',
      data: {
        token,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          firstName: user.first_name,
          lastName: user.last_name,
          kycStatus: user.kyc_status
        }
      }
    });
  } catch (error) {
    logger.error('Biometric login error', error);
    next(error);
  }
};

/**
 * Logout
 */
const logout = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.substring(7);

    if (token) {
      // Blacklist token
      const decoded = jwt.decode(token);
      if (decoded && decoded.exp) {
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
          await cache.set(`blacklist:${token}`, true, ttl);
        }
      }

      // Delete session
      await query('DELETE FROM sessions WHERE token = $1', [token]);
    }

    logger.info('User logged out', { userId: req.user.id });

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    logger.error('Logout error', error);
    next(error);
  }
};

/**
 * Refresh token
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Check if session exists
    const sessionResult = await query(
      'SELECT * FROM sessions WHERE refresh_token = $1 AND expires_at > CURRENT_TIMESTAMP',
      [refreshToken]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    // Generate new token
    const newToken = jwt.sign(
      { userId: decoded.userId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Update session
    await query(
      'UPDATE sessions SET token = $1, last_activity = CURRENT_TIMESTAMP WHERE refresh_token = $2',
      [newToken, refreshToken]
    );

    res.json({
      success: true,
      data: {
        token: newToken
      }
    });
  } catch (error) {
    logger.error('Refresh token error', error);
    next(error);
  }
};

/**
 * Get user profile
 */
const getProfile = async (req, res, next) => {
  try {
    const userResult = await query(
      'SELECT id, email, phone, first_name, last_name, date_of_birth, kyc_status, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: userResult.rows[0]
    });
  } catch (error) {
    logger.error('Get profile error', error);
    next(error);
  }
};

/**
 * Update profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, dateOfBirth } = req.body;

    await query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           date_of_birth = COALESCE($3, date_of_birth),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [firstName, lastName, dateOfBirth, req.user.id]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    logger.error('Update profile error', error);
    next(error);
  }
};

/**
 * Change password
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get current password hash
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, req.user.id]
    );

    logger.info('Password changed', { userId: req.user.id });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Change password error', error);
    next(error);
  }
};

/**
 * Set transaction PIN
 */
const setTransactionPIN = async (req, res, next) => {
  try {
    const { pin } = req.body;

    if (!pin || pin.length !== 6) {
      return res.status(400).json({
        success: false,
        message: 'PIN must be 6 digits'
      });
    }

    // Hash PIN
    const pinHash = await bcrypt.hash(pin, 10);

    await query(
      'UPDATE users SET transaction_pin_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [pinHash, req.user.id]
    );

    logger.info('Transaction PIN set', { userId: req.user.id });

    res.json({
      success: true,
      message: 'Transaction PIN set successfully'
    });
  } catch (error) {
    logger.error('Set transaction PIN error', error);
    next(error);
  }
};

/**
 * Verify transaction PIN
 */
const verifyTransactionPIN = async (req, res, next) => {
  try {
    const { pin } = req.body;

    const userResult = await query(
      'SELECT transaction_pin_hash FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0 || !userResult.rows[0].transaction_pin_hash) {
      return res.status(400).json({
        success: false,
        message: 'Transaction PIN not set'
      });
    }

    const isValid = await bcrypt.compare(pin, userResult.rows[0].transaction_pin_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid transaction PIN'
      });
    }

    res.json({
      success: true,
      message: 'Transaction PIN verified'
    });
  } catch (error) {
    logger.error('Verify transaction PIN error', error);
    next(error);
  }
};

/**
 * Forgot password
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email, phone } = req.body;
    const identifier = email || phone;

    const userResult = await query(
      'SELECT id FROM users WHERE email = $1 OR phone = $1',
      [identifier]
    );

    if (userResult.rows.length === 0) {
      // Don't reveal if user exists
      return res.json({
        success: true,
        message: 'If the account exists, a password reset link has been sent'
      });
    }

    // Generate OTP
    const otp = generateOTP();
    await sendOTP(identifier, otp, 'password_reset');

    // Store OTP
    await query(
      `INSERT INTO otps (user_id, phone, email, otp_code, purpose, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP + INTERVAL '10 minutes', CURRENT_TIMESTAMP)`,
      [
        userResult.rows[0].id,
        phone || null,
        email || null,
        otp,
        'password_reset'
      ]
    );

    res.json({
      success: true,
      message: 'Password reset OTP sent'
    });
  } catch (error) {
    logger.error('Forgot password error', error);
    next(error);
  }
};

/**
 * Reset password
 */
const resetPassword = async (req, res, next) => {
  try {
    const { email, phone, otp, newPassword } = req.body;
    const identifier = email || phone;

    // Verify OTP
    const otpResult = await query(
      `SELECT user_id FROM otps 
       WHERE (phone = $1 OR email = $1) 
       AND otp_code = $2 
       AND purpose = 'password_reset'
       AND verified = FALSE 
       AND expires_at > CURRENT_TIMESTAMP
       ORDER BY created_at DESC
       LIMIT 1`,
      [identifier, otp]
    );

    if (otpResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Update password
    await query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [passwordHash, otpResult.rows[0].user_id]
    );

    // Mark OTP as verified
    await query(
      'UPDATE otps SET verified = TRUE WHERE id = $1',
      [otpResult.rows[0].id]
    );

    logger.info('Password reset', { userId: otpResult.rows[0].user_id });

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    logger.error('Reset password error', error);
    next(error);
  }
};

module.exports = {
  register,
  login,
  verifyOTP,
  resendOTP,
  biometricLogin,
  logout,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
  setTransactionPIN,
  verifyTransactionPIN,
  forgotPassword,
  resetPassword
};

