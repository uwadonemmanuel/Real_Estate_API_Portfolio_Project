const { body, validationResult } = require('express-validator');

// Validation result handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
  }
  next();
};

// User registration validation
const validateRegister = [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  body('phone').optional().isMobilePhone().withMessage('Invalid phone number'),
  handleValidationErrors,
];

// User login validation
const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// Property creation/update validation
const validateProperty = [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 20, max: 5000 }).withMessage('Description must be between 20 and 5000 characters'),
  body('type').isIn(['APARTMENT', 'HOUSE', 'VILLA', 'OFFICE', 'LAND', 'COMMERCIAL']).withMessage('Invalid property type'),
  body('status').optional().isIn(['AVAILABLE', 'SOLD', 'RENTED', 'PENDING']).withMessage('Invalid property status'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('location').trim().isLength({ min: 5, max: 200 }).withMessage('Location must be between 5 and 200 characters'),
  body('city').trim().isLength({ min: 2, max: 100 }).withMessage('City must be between 2 and 100 characters'),
  body('state').trim().isLength({ min: 2, max: 100 }).withMessage('State must be between 2 and 100 characters'),
  body('bedrooms').optional().isInt({ min: 0 }).withMessage('Bedrooms must be a non-negative integer'),
  body('bathrooms').optional().isInt({ min: 0 }).withMessage('Bathrooms must be a non-negative integer'),
  body('area').optional().isFloat({ min: 0 }).withMessage('Area must be a positive number'),
  body('images').optional().isArray().withMessage('Images must be an array'),
  body('features').optional().isArray().withMessage('Features must be an array'),
  handleValidationErrors,
];

// Booking validation
const validateBooking = [
  body('propertyId').isUUID().withMessage('Invalid property ID'),
  body('visitDate').optional().isISO8601().withMessage('Invalid visit date format'),
  body('notes').optional().trim().isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateProperty,
  validateBooking,
};

