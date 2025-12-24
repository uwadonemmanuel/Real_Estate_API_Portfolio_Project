const ApiLog = require('../models/mongodb/ApiLog');

// Request logging middleware
const requestLogger = async (req, res, next) => {
  const startTime = Date.now();

  // Override res.json to capture response
  const originalJson = res.json.bind(res);
  res.json = function (data) {
    const responseTime = Date.now() - startTime;

    // Log asynchronously (don't block response)
    ApiLog.create({
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      responseTime,
      userId: req.user?.id,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      error: res.statusCode >= 400 ? JSON.stringify(data) : null,
    }).catch((err) => {
      // Silently fail logging to not break the API
      console.error('Failed to log API request:', err);
    });

    return originalJson(data);
  };

  next();
};

module.exports = requestLogger;

