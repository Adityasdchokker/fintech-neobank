const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { query, transaction } = require('../../config/database');
const logger = require('../../utils/logger');

/**
 * Generate reference number
 */
const generateReferenceNumber = (type) => {
  const prefix = type.toUpperCase().substring(0, 4);
  const timestamp = Date.now().toString().substring(5);
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}${timestamp}${random}`;
};

/**
 * Transfer money (internal transfer)
 */
const transfer = async (req, res, next) => {
  try {
    const { fromAccountId, toAccountId, amount, description, pin } = req.body;
    const userId = req.user.id;

    // Verify transaction PIN
    const userResult = await query(
      'SELECT transaction_pin_hash FROM users WHERE id = $1',
      [userId]
    );

    if (!userResult.rows[0]?.transaction_pin_hash) {
      return res.status(400).json({
        success: false,
        message: 'Transaction PIN not set'
      });
    }

    const isValidPIN = await bcrypt.compare(pin, userResult.rows[0].transaction_pin_hash);
    if (!isValidPIN) {
      return res.status(401).json({
        success: false,
        message: 'Invalid transaction PIN'
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount'
      });
    }

    // Process transfer
    const result = await processTransfer(fromAccountId, toAccountId, amount, description, userId);

    logger.info('Transfer completed', { userId, fromAccountId, toAccountId, amount });

    res.json({
      success: true,
      message: 'Transfer completed successfully',
      data: result
    });
  } catch (error) {
    logger.error('Transfer error', error);
    next(error);
  }
};

/**
 * NEFT transfer
 */
const neft = async (req, res, next) => {
  try {
    const { accountId, beneficiaryId, amount, description, pin } = req.body;
    const userId = req.user.id;

    // Verify PIN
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

    // Get beneficiary
    const beneficiaryResult = await query(
      'SELECT * FROM beneficiaries WHERE id = $1 AND user_id = $2',
      [beneficiaryId, userId]
    );

    if (beneficiaryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    const beneficiary = beneficiaryResult.rows[0];

    // Process NEFT
    const referenceNumber = generateReferenceNumber('neft');
    const result = await processNEFT(accountId, beneficiary, amount, description, referenceNumber, userId);

    logger.info('NEFT transfer initiated', { userId, accountId, beneficiaryId, amount, referenceNumber });

    res.json({
      success: true,
      message: 'NEFT transfer initiated successfully',
      data: result
    });
  } catch (error) {
    logger.error('NEFT error', error);
    next(error);
  }
};

/**
 * RTGS transfer
 */
const rtgs = async (req, res, next) => {
  try {
    const { accountId, beneficiaryId, amount, description, pin } = req.body;
    const userId = req.user.id;

    if (amount < 200000) {
      return res.status(400).json({
        success: false,
        message: 'RTGS minimum amount is ₹2,00,000'
      });
    }

    // Verify PIN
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

    // Get beneficiary
    const beneficiaryResult = await query(
      'SELECT * FROM beneficiaries WHERE id = $1 AND user_id = $2',
      [beneficiaryId, userId]
    );

    if (beneficiaryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    const beneficiary = beneficiaryResult.rows[0];

    // Process RTGS
    const referenceNumber = generateReferenceNumber('rtgs');
    const result = await processRTGS(accountId, beneficiary, amount, description, referenceNumber, userId);

    logger.info('RTGS transfer initiated', { userId, accountId, beneficiaryId, amount, referenceNumber });

    res.json({
      success: true,
      message: 'RTGS transfer initiated successfully',
      data: result
    });
  } catch (error) {
    logger.error('RTGS error', error);
    next(error);
  }
};

/**
 * IMPS transfer
 */
const imps = async (req, res, next) => {
  try {
    const { accountId, beneficiaryId, amount, description, pin } = req.body;
    const userId = req.user.id;

    // Verify PIN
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

    // Get beneficiary
    const beneficiaryResult = await query(
      'SELECT * FROM beneficiaries WHERE id = $1 AND user_id = $2',
      [beneficiaryId, userId]
    );

    if (beneficiaryResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Beneficiary not found'
      });
    }

    const beneficiary = beneficiaryResult.rows[0];

    // Process IMPS
    const referenceNumber = generateReferenceNumber('imps');
    const result = await processIMPS(accountId, beneficiary, amount, description, referenceNumber, userId);

    logger.info('IMPS transfer initiated', { userId, accountId, beneficiaryId, amount, referenceNumber });

    res.json({
      success: true,
      message: 'IMPS transfer completed successfully',
      data: result
    });
  } catch (error) {
    logger.error('IMPS error', error);
    next(error);
  }
};

/**
 * Get transactions
 */
const getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, type, startDate, endDate } = req.query;
    const userId = req.user.id;

    // Get user's account IDs
    const accountsResult = await query(
      'SELECT id FROM accounts WHERE user_id = $1',
      [userId]
    );

    if (accountsResult.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          transactions: [],
          pagination: { page: 1, limit: parseInt(limit), total: 0, totalPages: 0 }
        }
      });
    }

    const accountIds = accountsResult.rows.map(a => a.id);

    let queryText = `
      SELECT t.*, a.account_number, a.account_type
      FROM transactions t
      JOIN accounts a ON t.account_id = a.id
      WHERE t.account_id = ANY($1)
    `;
    const params = [accountIds];

    if (type) {
      queryText += ` AND t.transaction_type = $${params.length + 1}`;
      params.push(type);
    }

    if (startDate) {
      queryText += ` AND t.created_at >= $${params.length + 1}`;
      params.push(startDate);
    }

    if (endDate) {
      queryText += ` AND t.created_at <= $${params.length + 1}`;
      params.push(endDate);
    }

    queryText += ` ORDER BY t.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, (page - 1) * limit);

    const result = await query(queryText, params);

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) as total FROM transactions WHERE account_id = ANY($1)`,
      [accountIds]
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
    logger.error('Get transactions error', error);
    next(error);
  }
};

/**
 * Get transaction details
 */
const getTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await query(
      `SELECT t.*, a.account_number, a.account_type
       FROM transactions t
       JOIN accounts a ON t.account_id = a.id
       WHERE t.id = $1 AND a.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    logger.error('Get transaction error', error);
    next(error);
  }
};

// Helper functions
const processTransfer = async (fromAccountId, toAccountId, amount, description, userId) => {
  return await transaction(async (client) => {
    // Lock accounts
    const fromAccount = await client.query(
      'SELECT * FROM accounts WHERE id = $1 FOR UPDATE',
      [fromAccountId]
    );

    if (fromAccount.rows.length === 0) {
      throw new Error('From account not found');
    }

    if (fromAccount.rows[0].available_balance < amount) {
      throw new Error('Insufficient balance');
    }

    const toAccount = await client.query(
      'SELECT * FROM accounts WHERE id = $1 FOR UPDATE',
      [toAccountId]
    );

    if (toAccount.rows.length === 0) {
      throw new Error('To account not found');
    }

    const referenceNumber = generateReferenceNumber('tran');

    // Debit from account
    const newFromBalance = parseFloat(fromAccount.rows[0].balance) - amount;
    const newFromAvailableBalance = parseFloat(fromAccount.rows[0].available_balance) - amount;

    await client.query(
      `UPDATE accounts SET balance = $1, available_balance = $2 WHERE id = $3`,
      [newFromBalance, newFromAvailableBalance, fromAccountId]
    );

    // Create debit transaction
    const debitTransactionId = uuidv4();
    await client.query(
      `INSERT INTO transactions (id, account_id, transaction_type, amount, balance_before, balance_after, description, reference_number, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)`,
      [
        debitTransactionId,
        fromAccountId,
        'debit',
        amount,
        fromAccount.rows[0].balance,
        newFromBalance,
        description || 'Transfer',
        referenceNumber,
        'completed'
      ]
    );

    // Credit to account
    const newToBalance = parseFloat(toAccount.rows[0].balance) + amount;
    const newToAvailableBalance = parseFloat(toAccount.rows[0].available_balance) + amount;

    await client.query(
      `UPDATE accounts SET balance = $1, available_balance = $2 WHERE id = $3`,
      [newToBalance, newToAvailableBalance, toAccountId]
    );

    // Create credit transaction
    const creditTransactionId = uuidv4();
    await client.query(
      `INSERT INTO transactions (id, account_id, transaction_type, amount, balance_before, balance_after, description, reference_number, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, CURRENT_TIMESTAMP)`,
      [
        creditTransactionId,
        toAccountId,
        'credit',
        amount,
        toAccount.rows[0].balance,
        newToBalance,
        description || 'Transfer',
        referenceNumber,
        'completed'
      ]
    );

    return {
      referenceNumber,
      debitTransactionId,
      creditTransactionId,
      amount,
      status: 'completed'
    };
  });
};

const processNEFT = async (accountId, beneficiary, amount, description, referenceNumber, userId) => {
  // In production, integrate with NEFT gateway
  // For now, simulate processing
  const transactionId = uuidv4();

  await query(
    `INSERT INTO transactions (id, account_id, transaction_type, amount, balance_before, balance_after, description, reference_number, beneficiary_account_number, beneficiary_ifsc, beneficiary_name, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)`,
    [
      transactionId,
      accountId,
      'neft',
      amount,
      0, // Will be updated after balance check
      0,
      description || 'NEFT Transfer',
      referenceNumber,
      beneficiary.account_number,
      beneficiary.ifsc,
      beneficiary.name,
      'pending' // NEFT is processed in batches
    ]
  );

  return {
    transactionId,
    referenceNumber,
    status: 'pending',
    message: 'NEFT transfer will be processed in the next batch'
  };
};

const processRTGS = async (accountId, beneficiary, amount, description, referenceNumber, userId) => {
  // In production, integrate with RTGS gateway
  const transactionId = uuidv4();

  await query(
    `INSERT INTO transactions (id, account_id, transaction_type, amount, balance_before, balance_after, description, reference_number, beneficiary_account_number, beneficiary_ifsc, beneficiary_name, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)`,
    [
      transactionId,
      accountId,
      'rtgs',
      amount,
      0,
      0,
      description || 'RTGS Transfer',
      referenceNumber,
      beneficiary.account_number,
      beneficiary.ifsc,
      beneficiary.name,
      'pending'
    ]
  );

  return {
    transactionId,
    referenceNumber,
    status: 'pending',
    message: 'RTGS transfer will be processed during banking hours'
  };
};

const processIMPS = async (accountId, beneficiary, amount, description, referenceNumber, userId) => {
  // In production, integrate with IMPS gateway
  return await transaction(async (client) => {
    // Similar to processTransfer but with IMPS gateway integration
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

    const newBalance = parseFloat(account.rows[0].balance) - amount;
    const newAvailableBalance = parseFloat(account.rows[0].available_balance) - amount;

    await client.query(
      `UPDATE accounts SET balance = $1, available_balance = $2 WHERE id = $3`,
      [newBalance, newAvailableBalance, accountId]
    );

    const transactionId = uuidv4();
    await client.query(
      `INSERT INTO transactions (id, account_id, transaction_type, amount, balance_before, balance_after, description, reference_number, beneficiary_account_number, beneficiary_ifsc, beneficiary_name, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP)`,
      [
        transactionId,
        accountId,
        'imps',
        amount,
        account.rows[0].balance,
        newBalance,
        description || 'IMPS Transfer',
        referenceNumber,
        beneficiary.account_number,
        beneficiary.ifsc,
        beneficiary.name,
        'completed'
      ]
    );

    return {
      transactionId,
      referenceNumber,
      status: 'completed'
    };
  });
};

module.exports = {
  transfer,
  neft,
  rtgs,
  imps,
  getTransactions,
  getTransaction
};

