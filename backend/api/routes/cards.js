const express = require('express');
const router = express.Router();
const cardController = require('../controllers/cardController');
const { requireKYC } = require('../middleware/auth');

router.get('/', requireKYC, cardController.getCards);
router.post('/request', requireKYC, cardController.requestCard);
router.post('/:id/block', requireKYC, cardController.blockCard);
router.post('/:id/unblock', requireKYC, cardController.unblockCard);
router.post('/:id/pin-change', requireKYC, cardController.changePIN);

module.exports = router;

