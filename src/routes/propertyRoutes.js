const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { propertyCreationLimiter } = require('../middleware/rateLimiter');
const { validateProperty } = require('../utils/validators');
const { cache } = require('../middleware/cache');

// Public routes (with optional auth for analytics)
router.get('/', optionalAuth, cache(300), propertyController.getProperties);
router.get('/:id', optionalAuth, cache(300), propertyController.getPropertyById);

// Protected routes (Agent/Admin only)
router.post(
  '/',
  authenticate,
  authorize('AGENT', 'ADMIN'),
  propertyCreationLimiter,
  validateProperty,
  propertyController.createProperty
);
router.put(
  '/:id',
  authenticate,
  authorize('AGENT', 'ADMIN'),
  validateProperty,
  propertyController.updateProperty
);
router.delete(
  '/:id',
  authenticate,
  authorize('AGENT', 'ADMIN'),
  propertyController.deleteProperty
);

module.exports = router;

