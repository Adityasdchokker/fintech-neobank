const { v4: uuidv4 } = require('uuid');
const { query, transaction } = require('../../config/database');
const { mask } = require('../../utils/encryption');
const logger = require('../../utils/logger');

/**
 * Generate account number
 */
const generateAccountNumber = () => {
  // Generate 12-digit account number
  const prefix = '10'; // Bank prefix
  const random = Math.floor(1000000000 + Math.random() * 9000000000);
  return prefix + random.toString().substring(0, 10);
};

/**
 * Generate IFSC code
 */
const generateIFSC = () => {
  return process.env.BANK_IFSC || 'NBANK0000001';
};

/**
 * Create account
 */
const createAccount = async (req, res, next) => {
  try {
    const { accountType } = req.body;
    const userId = req.user.id;

    if (!['savings', 'current'].includes(accountType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account type'
      });
    }

    // Check if user already has an account of this type
    const existingAccount = await query(
      'SELECT id FROM accounts WHERE user_id = $1 AND account_type = $2',
      [userId, accountType]
    );

    if (existingAccount.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: `You already have a ${accountType} account`
      });
    }

    const accountNumber = generateAccountNumber();
    const ifsc = generateIFSC();

    const accountId = uuidv4();

    await query(
      `INSERT INTO accounts (id, user_id, account_number, ifsc, account_type, balance, available_balance, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)`,
      [accountId, userId, accountNumber, ifsc, accountType, 0.00, 0.00, 'active']
    );

    logger.info('Account created', { userId, accountId, accountNumber });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        id: accountId,
        accountNumber: mask(accountNumber, 0, 4),
        fullAccountNumber: accountNumber,
        ifsc,
        accountType,
        balance: 0.00,
        status: 'active'
      }
    });
  } catch (error) {
    logger.error('Create account error', error);
    next(error);
  }
};

/**
 * Get all accounts
 */
const getAccounts = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const result = await query(
      `SELECT id, account_number, ifsc, account_type, balance, available_balance, status, created_at
       FROM accounts WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );

    const accounts = result.rows.map(account => ({
      ...account,
      accountNumber: mask(account.account_number, 0, 4)
    }));

    res.json({
      success: true,
      data: accounts
    });
  } catch (error) {
    logger.error('Get accounts error', error);
    next(error);
  }
};

/**
 * Get account details
 */
const getAccount = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await query(
      `SELECT id, account_number, ifsc, account_type, balance, available_balance, currency, status, created_at
       FROM accounts WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    const account = result.rows[0];

    res.json({
      success: true,
      data: {
        ...account,
        accountNumber: mask(account.account_number, 0, 4),
        fullAccountNumber: account.account_number
      }
    });
  } catch (error) {
    logger.error('Get account error', error);
    next(error);
  }
};

/**
 * Get account balance
 */
const getBalance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await query(
      `SELECT balance, available_balance, currency FROM accounts WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    logger.error('Get balance error', error);
    next(error);
  }
};

/**
 * Get account statement
 */
const getStatement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { startDate, endDate, page = 1, limit = 50 } = req.query;
    const userId = req.user.id;

    // Verify account ownership
    const accountResult = await query(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (accountResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    let queryText = `
      SELECT id, transaction_type, amount, balance_before, balance_after, 
             description, reference_number, status, created_at
      FROM transactions
      WHERE account_id = $1
    `;
    const params = [id];

    if (startDate) {
      queryText += ` AND created_at >= $${params.length + 1}`;
      params.push(startDate);
    }

    if (endDate) {
      queryText += ` AND created_at <= $${params.length + 1}`;
      params.push(endDate);
    }

    queryText += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, (page - 1) * limit);

    const result = await query(queryText, params);

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) as total FROM transactions WHERE account_id = $1`,
      [id]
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
    logger.error('Get statement error', error);
    next(error);
  }
};

/**
 * Get account transactions
 */
const getTransactions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const userId = req.user.id;

    // Verify account ownership
    const accountResult = await query(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (accountResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    const result = await query(
      `SELECT id, transaction_type, amount, balance_after, description, 
              reference_number, status, created_at
       FROM transactions
       WHERE account_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [id, limit, (page - 1) * limit]
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    logger.error('Get transactions error', error);
    next(error);
  }
};

module.exports = {
  createAccount,
  getAccounts,
  getAccount,
  getBalance,
  getStatement,
  getTransactions
};

