const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const { requireKYC } = require('../middleware/auth');

router.get('/', accountController.getAccounts);
router.post('/create', requireKYC, accountController.createAccount);
router.get('/:id', accountController.getAccount);
router.get('/:id/balance', accountController.getBalance);
router.get('/:id/statement', accountController.getStatement);
router.get('/:id/transactions', accountController.getTransactions);

module.exports = router;

