const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');

router.get('/tickets', supportController.getTickets);
router.post('/tickets', supportController.createTicket);
router.get('/tickets/:id', supportController.getTicket);
router.post('/tickets/:id/messages', supportController.sendMessage);

module.exports = router;

