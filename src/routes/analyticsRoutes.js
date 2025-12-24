const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/dashboard', analyticsController.getDashboard);
router.get('/logs', analyticsController.getApiLogs);

module.exports = router;

