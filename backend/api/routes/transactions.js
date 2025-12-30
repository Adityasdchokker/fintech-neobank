const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { requireKYC, requireTransactionPIN } = require('../middleware/auth');

router.get('/', transactionController.getTransactions);
router.get('/:id', transactionController.getTransaction);
router.post('/transfer', requireKYC, requireTransactionPIN, transactionController.transfer);
router.post('/neft', requireKYC, requireTransactionPIN, transactionController.neft);
router.post('/rtgs', requireKYC, requireTransactionPIN, transactionController.rtgs);
router.post('/imps', requireKYC, requireTransactionPIN, transactionController.imps);

module.exports = router;

