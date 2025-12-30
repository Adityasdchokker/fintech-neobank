const { query } = require('../config/database');
const logger = require('./logger');

/**
 * Generate random OTP
 */
const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }
  return otp;
};

/**
 * Send OTP via SMS or Email
 */
const sendOTP = async (recipient, otp, purpose) => {
  try {
    // In production, integrate with SMS/Email service
    // For now, just log it
    logger.info('OTP generated', {
      recipient: recipient.substring(0, 3) + '***',
      purpose,
      otp // In production, don't log actual OTP
    });

    // TODO: Integrate with Twilio for SMS
    // TODO: Integrate with Nodemailer for Email
    
    return true;
  } catch (error) {
    logger.error('Send OTP error', error);
    throw error;
  }
};

/**
 * Verify OTP
 */
const verifyOTP = async (userId, phone, email, otp, purpose) => {
  try {
    const result = await query(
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

    if (result.rows.length === 0) {
      return false;
    }

    // Mark as verified
    await query(
      'UPDATE otps SET verified = TRUE WHERE id = $1',
      [result.rows[0].id]
    );

    return true;
  } catch (error) {
    logger.error('Verify OTP error', error);
    return false;
  }
};

module.exports = {
  generateOTP,
  sendOTP,
  verifyOTP
};

