const crypto = require('crypto');

const ALGORITHM = process.env.ENCRYPTION_ALGORITHM || 'aes-256-gcm';
const KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');

// Ensure encryption key is 32 bytes
const getEncryptionKey = () => {
  if (KEY.length === 64) {
    return Buffer.from(KEY, 'hex');
  }
  return crypto.scryptSync(KEY, 'salt', 32);
};

/**
 * Encrypt sensitive data
 */
const encrypt = (text) => {
  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted: encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  } catch (error) {
    throw new Error('Encryption failed: ' + error.message);
  }
};

/**
 * Decrypt sensitive data
 */
const decrypt = (encryptedData) => {
  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(encryptedData.iv, 'hex');
    const authTag = Buffer.from(encryptedData.authTag, 'hex');
    
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    throw new Error('Decryption failed: ' + error.message);
  }
};

/**
 * Hash sensitive data (one-way)
 */
const hash = (text, salt = null) => {
  const saltToUse = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(text, saltToUse, 10000, 64, 'sha512').toString('hex');
  return {
    hash,
    salt: saltToUse
  };
};

/**
 * Verify hash
 */
const verifyHash = (text, hash, salt) => {
  const hashToVerify = crypto.pbkdf2Sync(text, salt, 10000, 64, 'sha512').toString('hex');
  return hashToVerify === hash;
};

/**
 * Generate secure random string
 */
const generateSecureRandom = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Mask sensitive data for display
 */
const mask = (text, startChars = 4, endChars = 4, maskChar = '*') => {
  if (!text || text.length <= startChars + endChars) {
    return maskChar.repeat(text?.length || 0);
  }
  const start = text.substring(0, startChars);
  const end = text.substring(text.length - endChars);
  const middle = maskChar.repeat(text.length - startChars - endChars);
  return start + middle + end;
};

module.exports = {
  encrypt,
  decrypt,
  hash,
  verifyHash,
  generateSecureRandom,
  mask
};

