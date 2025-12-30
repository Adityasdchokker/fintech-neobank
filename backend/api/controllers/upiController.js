const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
const { query, transaction } = require('../../config/database');
const logger = require('../../utils/logger');

/**
 * Generate UPI ID
 */
const generateUPIID = (phone, bankName = 'NBANK') => {
  // Format: phone@bankname
  return `${phone}@${bankName.toLowerCase()}`;
};

/**
 * Create UPI account
 */
const createUPI = async (req, res, next) => {
  try {
    const { accountId } = req.body;
    const userId = req.user.id;

    // Check if user already has UPI
    const existingUPI = await query(
      'SELECT id FROM upi_accounts WHERE user_id = $1',
      [userId]
    );

    if (existingUPI.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'UPI account already exists'
      });
    }

    // Verify account ownership
    const accountResult = await query(
      'SELECT id, account_number FROM accounts WHERE id = $1 AND user_id = $2',
      [accountId, userId]
    );

    if (accountResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    // Get user phone
    const userResult = await query(
      'SELECT phone FROM users WHERE id = $1',
      [userId]
    );

    const upiId = generateUPIID(userResult.rows[0].phone);
    const vpa = upiId;

    const upiAccountId = uuidv4();

    await query(
      `INSERT INTO upi_accounts (id, user_id, account_id, upi_id, vpa, status, default_account, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
      [upiAccountId, userId, accountId, upiId, vpa, 'active', true]
    );

    logger.info('UPI account created', { userId, upiId });

    res.status(201).json({
      success: true,
      message: 'UPI account created successfully',
      data: {
        id: upiAccountId,
        upiId,
        vpa,
        status: 'active'
      }
    });
  } catch (error) {
    logger.error('Create UPI error', error);
    next(error);
  }
};

/**
 * Get UPI account
 */
const getUPIAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT ua.*, a.account_number, a.account_type
       FROM upi_accounts ua
       JOIN accounts a ON ua.account_id = a.id
       WHERE ua.user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'UPI account not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    logger.error('Get UPI account error', error);
    next(error);
  }
};

/**
 * Send money via UPI
 */
const sendMoney = async (req, res, next) => {
  try {
    const { payeeVPA, amount, description, pin } = req.body;
    const userId = req.user.id;

    if (!payeeVPA || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payee VPA or amount'
      });
    }

    // Verify transaction PIN
    const userResult = await query(
      'SELECT transaction_pin_hash FROM users WHERE id = $1',
      [userId]
    );

    const isValidPIN = await bcrypt.compare(pin, userResult.rows[0].transaction_pin_hash);
    if (!isValidPIN) {
      return res.status(401).json({
        success: false,
        message: 'Invalid transaction PIN'
      });
    }

    // Get UPI account
    const upiResult = await query(
      `SELECT ua.*, a.balance, a.available_balance
       FROM upi_accounts ua
       JOIN accounts a ON ua.account_id = a.id
       WHERE ua.user_id = $1 AND ua.status = 'active'`,
      [userId]
    );

    if (upiResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'UPI account not found'
      });
    }

    const upiAccount = upiResult.rows[0];

    if (upiAccount.available_balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance'
      });
    }

    // Process UPI payment
    const result = await processUPIPayment(
      upiAccount.account_id,
      payeeVPA,
      amount,
      description,
      userId
    );

    logger.info('UPI payment sent', { userId, payeeVPA, amount });

    res.json({
      success: true,
      message: 'Payment sent successfully',
      data: result
    });
  } catch (error) {
    logger.error('Send UPI money error', error);
    next(error);
  }
};

/**
 * Request money via UPI
 */
const requestMoney = async (req, res, next) => {
  try {
    const { payerVPA, amount, description } = req.body;
    const userId = req.user.id;

    if (!payerVPA || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payer VPA or amount'
      });
    }

    // Get UPI account
    const upiResult = await query(
      'SELECT * FROM upi_accounts WHERE user_id = $1 AND status = $2',
      [userId, 'active']
    );

    if (upiResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'UPI account not found'
      });
    }

    const upiAccount = upiResult.rows[0];

    // Create UPI request
    const upiRequestId = uuidv4();
    const upiReference = `REQ${Date.now()}${Math.floor(Math.random() * 10000)}`;

    await query(
      `INSERT INTO upi_transactions (id, upi_account_id, transaction_type, amount, payer_vpa, payer_name, payee_vpa, payee_name, status, upi_reference, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)`,
      [
        upiRequestId,
        upiAccount.id,
        'request',
        amount,
        payerVPA,
        'Unknown', // Will be fetched from UPI network
        upiAccount.vpa,
        'User', // Will be fetched from user profile
        'pending',
        upiReference
      ]
    );

    logger.info('UPI request created', { userId, payerVPA, amount });

    res.json({
      success: true,
      message: 'Money request sent',
      data: {
        requestId: upiRequestId,
        upiReference,
        status: 'pending'
      }
    });
  } catch (error) {
    logger.error('Request UPI money error', error);
    next(error);
  }
};

/**
 * Generate QR code
 */
const generateQRCode = async (req, res, next) => {
  try {
    const { amount, description } = req.query;
    const userId = req.user.id;

    // Get UPI account
    const upiResult = await query(
      'SELECT * FROM upi_accounts WHERE user_id = $1 AND status = $2',
      [userId, 'active']
    );

    if (upiResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'UPI account not found'
      });
    }

    const upiAccount = upiResult.rows[0];

    // Generate UPI QR code string
    let qrString = `upi://pay?pa=${upiAccount.vpa}&pn=${encodeURIComponent('User Name')}`;
    if (amount) {
      qrString += `&am=${amount}`;
    }
    if (description) {
      qrString += `&tn=${encodeURIComponent(description)}`;
    }

    // Generate QR code image
    const qrCodeDataURL = await QRCode.toDataURL(qrString);

    // Store QR code data
    await query(
      `UPDATE upi_accounts SET qr_code_data = $1 WHERE id = $2`,
      [qrString, upiAccount.id]
    );

    res.json({
      success: true,
      data: {
        qrCode: qrCodeDataURL,
        upiString: qrString,
        vpa: upiAccount.vpa
      }
    });
  } catch (error) {
    logger.error('Generate QR code error', error);
    next(error);
  }
};

/**
 * Get UPI transactions
 */
const getUPITransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user.id;

    // Get UPI account
    const upiResult = await query(
      'SELECT id FROM upi_accounts WHERE user_id = $1',
      [userId]
    );

    if (upiResult.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          transactions: [],
          pagination: { page: 1, limit: parseInt(limit), total: 0, totalPages: 0 }
        }
      });
    }

    const upiAccountId = upiResult.rows[0].id;

    const result = await query(
      `SELECT * FROM upi_transactions
       WHERE upi_account_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [upiAccountId, limit, (page - 1) * limit]
    );

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) as total FROM upi_transactions WHERE upi_account_id = $1`,
      [upiAccountId]
    );

    res.json({
      success: true,
      data: {
        transactions: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: parseInt(countResult.rows[0].total),
          totalPages: Math.ceil(countResult.rows[0].total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get UPI transactions error', error);
    next(error);
  }
};

/**
 * Process UPI payment
 */
const processUPIPayment = async (accountId, payeeVPA, amount, description, userId) => {
  return await transaction(async (client) => {
    // Lock account
    const account = await client.query(
      'SELECT * FROM accounts WHERE id = $1 FOR UPDATE',
      [accountId]
    );

    if (account.rows.length === 0) {
      throw new Error('Account not found');
    }

    if (account.rows[0].available_balance < amount) {
      throw new Error('Insufficient balance');
    }

    // Debit account
    const newBalance = parseFloat(account.rows[0].balance) - amount;
    const newAvailableBalance = parseFloat(account.rows[0].available_balance) - amount;

    await client.query(
      `UPDATE accounts SET balance = $1, available_balance = $2 WHERE id = $3`,
      [newBalance, newAvailableBalance, accountId]
    );

    // Create transaction
    const transactionId = uuidv4();
    const referenceNumber = `UPI${Date.now()}${Math.floor(Math.random() * 10000)}`;
    const upiReference = `UPI${Date.now()}${Math.floor(Math.random() * 100000)}`;

    await client.query(
      `INSERT INTO transactions (id, account_id, transaction_type, amount, balance_before, balance_after, description, reference_number, upi_reference, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)`,
      [
        transactionId,
        accountId,
        'upi',
        amount,
        account.rows[0].balance,
        newBalance,
        description || `UPI Payment to ${payeeVPA}`,
        referenceNumber,
        upiReference,
        'completed'
      ]
    );

    // Create UPI transaction record
    const upiAccountResult = await client.query(
      'SELECT id FROM upi_accounts WHERE account_id = $1',
      [accountId]
    );

    if (upiAccountResult.rows.length > 0) {
      const upiTransactionId = uuidv4();
      await client.query(
        `INSERT INTO upi_transactions (id, upi_account_id, transaction_id, transaction_type, amount, payee_vpa, status, upi_reference, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)`,
        [
          upiTransactionId,
          upiAccountResult.rows[0].id,
          transactionId,
          'send',
          amount,
          payeeVPA,
          'completed',
          upiReference
        ]
      );
    }

    return {
      transactionId,
      referenceNumber,
      upiReference,
      status: 'completed'
    };
  });
};

module.exports = {
  createUPI,
  getUPIAccount,
  sendMoney,
  requestMoney,
  generateQRCode,
  getUPITransactions
};

