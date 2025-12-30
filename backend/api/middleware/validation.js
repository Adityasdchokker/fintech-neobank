const { body, validationResult } = require('express-validator');

/**
 * Validation result handler
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

/**
 * Register validation
 */
const validateRegister = [
  body('email').isEmail().normalizeEmail(),
  body('phone').isMobilePhone('en-IN'),
  body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/),
  body('firstName').trim().isLength({ min: 1, max: 100 }),
  body('lastName').trim().isLength({ min: 1, max: 100 }),
  body('dateOfBirth').optional().isISO8601(),
  handleValidationErrors
];

/**
 * Login validation
 */
const validateLogin = [
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().isMobilePhone('en-IN'),
  body('password').notEmpty(),
  handleValidationErrors
];

/**
 * OTP validation
 */
const validateOTP = [
  body('otp').isLength({ min: 6, max: 6 }).isNumeric(),
  body('purpose').isIn(['verification', 'login', 'transaction', 'password_reset']),
  handleValidationErrors
];

/**
 * Transaction validation
 */
const validateTransaction = [
  body('amount').isFloat({ min: 0.01 }),
  body('accountId').isUUID(),
  body('description').optional().trim().isLength({ max: 500 }),
  handleValidationErrors
];

/**
 * UPI transaction validation
 */
const validateUPITransaction = [
  body('amount').isFloat({ min: 0.01 }),
  body('payeeVPA').notEmpty(),
  body('pin').isLength({ min: 4, max: 6 }).isNumeric(),
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateOTP,
  validateTransaction,
  validateUPITransaction,
  handleValidationErrors
};

