// Ye file saare validation rules ek jagah rakhti hai - reusable across routes.
// express-validator ka pattern: rules define karo, phir ek middleware error check kare.

const { body, validationResult } = require('express-validator');

// Ye function har validation chain ke baad lagta hai.
// Agar koi rule fail hua, to 400 status ke saath saari errors ek saath bhej deta hai.
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
}

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['employee', 'manager']).withMessage('Role must be employee or manager'),
  handleValidationErrors
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const applyLeaveValidation = [
  body('leave_type').isIn(['sick', 'casual', 'earned', 'unpaid']).withMessage('Invalid leave type'),
  body('start_date').isISO8601().withMessage('start_date must be a valid date (YYYY-MM-DD)'),
  body('end_date').isISO8601().withMessage('end_date must be a valid date (YYYY-MM-DD)'),
  body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason must be under 500 characters'),
  handleValidationErrors
];

const updateLeaveValidation = [
  body('leave_type').optional().isIn(['sick', 'casual', 'earned', 'unpaid']).withMessage('Invalid leave type'),
  body('start_date').optional().isISO8601().withMessage('start_date must be a valid date'),
  body('end_date').optional().isISO8601().withMessage('end_date must be a valid date'),
  handleValidationErrors
];

const rejectValidation = [
  body('comments').trim().notEmpty().withMessage('Comments are required when rejecting a leave'),
  handleValidationErrors
];

module.exports = {
  registerValidation,
  loginValidation,
  applyLeaveValidation,
  updateLeaveValidation,
  rejectValidation
};
