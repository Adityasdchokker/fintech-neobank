const express = require('express');
const router = express.Router();
const upiController = require('../controllers/upiController');
const { requireKYC, requireTransactionPIN } = require('../middleware/auth');

router.post('/create', requireKYC, upiController.createUPI);
router.get('/account', requireKYC, upiController.getUPIAccount);
router.post('/send', requireKYC, requireTransactionPIN, upiController.sendMoney);
router.post('/request', requireKYC, upiController.requestMoney);
router.get('/qr-code', requireKYC, upiController.generateQRCode);
router.get('/transactions', requireKYC, upiController.getUPITransactions);

module.exports = router;

