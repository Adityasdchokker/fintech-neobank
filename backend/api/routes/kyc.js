const express = require('express');
const router = express.Router();
const kycController = require('../controllers/kycController');
const { requireKYC } = require('../middleware/auth');

router.post('/verify-aadhaar', kycController.verifyAadhaar);
router.post('/verify-pan', kycController.verifyPAN);
router.post('/upload-documents', kycController.uploadDocuments);
router.get('/status', kycController.getKYCStatus);
router.post('/video-kyc', kycController.initiateVideoKYC);

module.exports = router;

