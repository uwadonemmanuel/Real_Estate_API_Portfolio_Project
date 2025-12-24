const rateLimit = require('express-rate-limit');
const { getRedisClient } = require('../config/database');

// Custom Redis store for rate limiting
class RedisStore {
  constructor(options) {
    this.client = options.client;
    this.prefix = options.prefix || 'rl:';
    this.windowMs = options.windowMs || 15 * 60 * 1000;
  }

  async increment(key, cb) {
    const redisKey = `${this.prefix}${key}`;
    try {
      const count = await this.client.incr(redisKey);
      if (count === 1) {
        await this.client.expire(redisKey, Math.ceil(this.windowMs / 1000));
      }
      cb(null, count, null, Date.now() + this.windowMs);
    } catch (err) {
      cb(err);
    }
  }

  async decrement(key) {
    const redisKey = `${this.prefix}${key}`;
    await this.client.decr(redisKey);
  }

  async resetKey(key) {
    const redisKey = `${this.prefix}${key}`;
    await this.client.del(redisKey);
  }
}

const redis = getRedisClient();

// General API rate limiter
const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:',
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  }),
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:auth:',
    windowMs: 15 * 60 * 1000,
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
  },
  skipSuccessfulRequests: true,
});

// Property creation rate limiter (for agents/admins)
const propertyCreationLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:property:',
    windowMs: 60 * 60 * 1000,
  }),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit to 10 property creations per hour
  message: {
    success: false,
    message: 'Too many property creation attempts, please try again later.',
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
  propertyCreationLimiter,
};

