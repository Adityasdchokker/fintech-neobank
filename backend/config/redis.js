const redis = require('redis');
const logger = require('../utils/logger');

const client = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  retry_strategy: (options) => {
    if (options.error && options.error.code === 'ECONNREFUSED') {
      logger.error('Redis server connection refused');
      return new Error('Redis server connection refused');
    }
    if (options.total_retry_time > 1000 * 60 * 60) {
      return new Error('Retry time exhausted');
    }
    if (options.attempt > 10) {
      return undefined;
    }
    return Math.min(options.attempt * 100, 3000);
  }
});

client.on('connect', () => {
  logger.info('Redis connected successfully');
});

client.on('error', (err) => {
  logger.error('Redis error', err);
});

client.on('ready', () => {
  logger.info('Redis client ready');
});

// Connect to Redis
if (process.env.NODE_ENV !== 'test') {
  client.connect().catch(err => {
    logger.error('Failed to connect to Redis', err);
  });
}

// Cache helper functions
const cache = {
  get: async (key) => {
    try {
      const value = await client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis get error', error);
      return null;
    }
  },

  set: async (key, value, expirySeconds = null) => {
    try {
      const stringValue = JSON.stringify(value);
      if (expirySeconds) {
        await client.setEx(key, expirySeconds, stringValue);
      } else {
        await client.set(key, stringValue);
      }
      return true;
    } catch (error) {
      logger.error('Redis set error', error);
      return false;
    }
  },

  del: async (key) => {
    try {
      await client.del(key);
      return true;
    } catch (error) {
      logger.error('Redis delete error', error);
      return false;
    }
  },

  exists: async (key) => {
    try {
      const result = await client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis exists error', error);
      return false;
    }
  }
};

module.exports = {
  client,
  cache
};

