const { getRedisClient } = require('../config/database');

// Cache middleware
const cache = (duration = 300) => {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const redis = getRedisClient();
    const key = `cache:${req.originalUrl || req.url}`;

    try {
      const cachedData = await redis.get(key);

      if (cachedData) {
        return res.json(JSON.parse(cachedData));
      }

      // Store original json function
      const originalJson = res.json.bind(res);

      // Override json function to cache response
      res.json = function (data) {
        redis.setex(key, duration, JSON.stringify(data));
        return originalJson(data);
      };

      next();
    } catch (error) {
      // If Redis fails, continue without caching
      next();
    }
  };
};

// Clear cache for specific pattern
const clearCache = async (pattern) => {
  const redis = getRedisClient();
  try {
    const keys = await redis.keys(`cache:${pattern}*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Cache clear error:', error);
  }
};

// Clear all cache
const clearAllCache = async () => {
  const redis = getRedisClient();
  try {
    const keys = await redis.keys('cache:*');
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Cache clear error:', error);
  }
};

module.exports = {
  cache,
  clearCache,
  clearAllCache,
};

