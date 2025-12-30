const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { requireKYC } = require('../middleware/auth');

router.get('/spending', requireKYC, analyticsController.getSpending);
router.get('/income', requireKYC, analyticsController.getIncome);
router.get('/budget', requireKYC, analyticsController.getBudget);
router.get('/insights', requireKYC, analyticsController.getInsights);

module.exports = router;

