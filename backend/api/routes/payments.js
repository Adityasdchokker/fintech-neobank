const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireKYC, requireTransactionPIN } = require('../middleware/auth');

router.post('/bill', requireKYC, requireTransactionPIN, paymentController.payBill);
router.get('/billers', paymentController.getBillers);
router.post('/recharge', requireKYC, requireTransactionPIN, paymentController.recharge);
router.get('/history', requireKYC, paymentController.getPaymentHistory);

module.exports = router;

