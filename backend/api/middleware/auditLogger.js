const { query } = require('../../config/database');
const logger = require('../../utils/logger');

/**
 * Audit logging middleware
 * Logs all API requests for compliance and security
 */
const auditLogger = async (req, res, next) => {
  // Skip health check and static files
  if (req.path === '/health' || req.path.startsWith('/static')) {
    return next();
  }

  const startTime = Date.now();

  // Capture response
  const originalSend = res.send;
  res.send = function (data) {
    res.send = originalSend;
    
    const duration = Date.now() - startTime;
    const status = res.statusCode;
    
    // Log to database asynchronously (don't block response)
    setImmediate(async () => {
      try {
        await query(
          `INSERT INTO audit_logs 
           (user_id, action, resource_type, resource_id, ip_address, device_info, user_agent, request_data, response_data, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)`,
          [
            req.user?.id || null,
            `${req.method} ${req.path}`,
            req.path.split('/')[2] || 'unknown',
            req.params.id || null,
            req.ip || req.connection.remoteAddress,
            JSON.stringify({
              deviceId: req.headers['x-device-id'],
              deviceType: req.headers['x-device-type']
            }),
            req.headers['user-agent'],
            JSON.stringify({
              body: req.body,
              query: req.query,
              params: req.params
            }),
            JSON.stringify({
              statusCode: status,
              duration
            }),
            status >= 200 && status < 300 ? 'success' : 'failure'
          ]
        );
      } catch (error) {
        logger.error('Audit logging error', error);
      }
    });

    return originalSend.call(this, data);
  };

  next();
};

module.exports = auditLogger;

