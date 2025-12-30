const { query, transaction } = require('../../config/database');
const { encrypt, mask } = require('../../utils/encryption');
const logger = require('../../utils/logger');
const axios = require('axios');

/**
 * Verify Aadhaar
 */
const verifyAadhaar = async (req, res, next) => {
  try {
    const { aadhaarNumber, otp } = req.body;
    const userId = req.user.id;

    if (!aadhaarNumber || aadhaarNumber.length !== 12) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Aadhaar number'
      });
    }

    // In production, integrate with Aadhaar verification API
    // For now, simulate verification
    const isVerified = await verifyAadhaarWithAPI(aadhaarNumber, otp);

    if (!isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Aadhaar verification failed'
      });
    }

    // Encrypt and store Aadhaar
    const encryptedAadhaar = encrypt(aadhaarNumber);

    await transaction(async (client) => {
      // Update user
      await client.query(
        `UPDATE users 
         SET aadhaar_verified = TRUE, 
             aadhaar_number = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [JSON.stringify(encryptedAadhaar), userId]
      );

      // Store document
      await client.query(
        `INSERT INTO kyc_documents (user_id, document_type, document_number, verification_status, created_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
        [userId, 'aadhaar', mask(aadhaarNumber), 'verified']
      );

      // Update KYC status
      await client.query(
        `UPDATE users 
         SET kyc_status = CASE 
           WHEN pan_verified = TRUE AND address_proof_verified = TRUE THEN 'verified'
           ELSE 'in_progress'
         END
         WHERE id = $1`,
        [userId]
      );
    });

    logger.info('Aadhaar verified', { userId });

    res.json({
      success: true,
      message: 'Aadhaar verified successfully'
    });
  } catch (error) {
    logger.error('Aadhaar verification error', error);
    next(error);
  }
};

/**
 * Verify PAN
 */
const verifyPAN = async (req, res, next) => {
  try {
    const { panNumber, dateOfBirth, fullName } = req.body;
    const userId = req.user.id;

    if (!panNumber || panNumber.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Invalid PAN number'
      });
    }

    // In production, integrate with PAN verification API
    const isVerified = await verifyPANWithAPI(panNumber, dateOfBirth, fullName);

    if (!isVerified) {
      return res.status(400).json({
        success: false,
        message: 'PAN verification failed'
      });
    }

    // Encrypt and store PAN
    const encryptedPAN = encrypt(panNumber);

    await transaction(async (client) => {
      // Update user
      await client.query(
        `UPDATE users 
         SET pan_verified = TRUE, 
             pan_number = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [JSON.stringify(encryptedPAN), userId]
      );

      // Store document
      await client.query(
        `INSERT INTO kyc_documents (user_id, document_type, document_number, verification_status, created_at)
         VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
        [userId, 'pan', mask(panNumber), 'verified']
      );

      // Update KYC status
      await client.query(
        `UPDATE users 
         SET kyc_status = CASE 
           WHEN aadhaar_verified = TRUE AND address_proof_verified = TRUE THEN 'verified'
           ELSE 'in_progress'
         END
         WHERE id = $1`,
        [userId]
      );
    });

    logger.info('PAN verified', { userId });

    res.json({
      success: true,
      message: 'PAN verified successfully'
    });
  } catch (error) {
    logger.error('PAN verification error', error);
    next(error);
  }
};

/**
 * Upload documents
 */
const uploadDocuments = async (req, res, next) => {
  try {
    const { documentType, fileUrl, fileHash } = req.body;
    const userId = req.user.id;

    if (!['address_proof', 'photo', 'signature'].includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document type'
      });
    }

    // In production, upload to S3 and get URL
    await query(
      `INSERT INTO kyc_documents (user_id, document_type, file_url, file_hash, verification_status, created_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)`,
      [userId, documentType, fileUrl, fileHash, 'pending']
    );

    // If address proof, mark as verified after manual review
    if (documentType === 'address_proof') {
      // In production, trigger manual review workflow
      // For now, auto-verify
      await query(
        `UPDATE kyc_documents 
         SET verification_status = 'verified', verified_at = CURRENT_TIMESTAMP
         WHERE user_id = $1 AND document_type = 'address_proof'`,
        [userId]
      );

      await query(
        `UPDATE users 
         SET address_proof_verified = TRUE,
             kyc_status = CASE 
               WHEN aadhaar_verified = TRUE AND pan_verified = TRUE THEN 'verified'
               ELSE 'in_progress'
             END
         WHERE id = $1`,
        [userId]
      );
    }

    logger.info('Document uploaded', { userId, documentType });

    res.json({
      success: true,
      message: 'Document uploaded successfully'
    });
  } catch (error) {
    logger.error('Document upload error', error);
    next(error);
  }
};

/**
 * Get KYC status
 */
const getKYCStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const userResult = await query(
      `SELECT kyc_status, aadhaar_verified, pan_verified, address_proof_verified, video_kyc_completed
       FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = userResult.rows[0];

    // Get documents
    const docsResult = await query(
      `SELECT document_type, verification_status, created_at
       FROM kyc_documents WHERE user_id = $1`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        kycStatus: user.kyc_status,
        aadhaarVerified: user.aadhaar_verified,
        panVerified: user.pan_verified,
        addressProofVerified: user.address_proof_verified,
        videoKYCCompleted: user.video_kyc_completed,
        documents: docsResult.rows
      }
    });
  } catch (error) {
    logger.error('Get KYC status error', error);
    next(error);
  }
};

/**
 * Initiate video KYC
 */
const initiateVideoKYC = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // In production, integrate with video KYC service
    const videoKYCUrl = `https://videokyc.service.com/session/${userId}`;

    res.json({
      success: true,
      message: 'Video KYC session created',
      data: {
        videoKYCUrl,
        sessionId: userId
      }
    });
  } catch (error) {
    logger.error('Video KYC error', error);
    next(error);
  }
};

// Helper functions (mock implementations)
const verifyAadhaarWithAPI = async (aadhaarNumber, otp) => {
  // In production, call Aadhaar verification API
  // For now, return true for demo
  return true;
};

const verifyPANWithAPI = async (panNumber, dateOfBirth, fullName) => {
  // In production, call PAN verification API
  // For now, return true for demo
  return true;
};

module.exports = {
  verifyAadhaar,
  verifyPAN,
  uploadDocuments,
  getKYCStatus,
  initiateVideoKYC
};

