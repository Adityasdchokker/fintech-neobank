const express = require('express');
const router = express.Router();
const investmentController = require('../controllers/investmentController');
const { requireKYC, requireTransactionPIN } = require('../middleware/auth');

router.get('/', requireKYC, investmentController.getInvestments);
router.post('/fd', requireKYC, requireTransactionPIN, investmentController.createFD);
router.post('/rd', requireKYC, requireTransactionPIN, investmentController.createRD);
router.get('/portfolio', requireKYC, investmentController.getPortfolio);

module.exports = router;

