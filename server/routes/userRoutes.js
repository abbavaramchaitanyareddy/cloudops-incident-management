const express = require('express');
const { body } = require('express-validator');
const {
  getUsers,
  getAssignees,
  getProfile,
  updateProfile,
  updateUserByAdmin,
  deleteUserByAdmin,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const User = require('../models/User');

const router = express.Router();

const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('department')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Department cannot exceed 80 characters.'),
  body('jobTitle')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Job title cannot exceed 80 characters.'),
];

const adminUpdateUserValidation = [
  body('role')
    .optional()
    .isIn(User.ROLES)
    .withMessage('Role must be ADMIN or DEVELOPER.'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value.'),
  body('department')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Department cannot exceed 80 characters.'),
  body('jobTitle')
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Job title cannot exceed 80 characters.'),
];

router.use(protect);

// Specific routes before parameterized /:id
router.get('/assignees', getAssignees);
router
  .route('/profile')
  .get(getProfile)
  .put(updateProfileValidation, validateRequest, updateProfile);

// Admin-only routes
router.get('/', authorize('ADMIN'), getUsers);
router.patch('/:id', authorize('ADMIN'), adminUpdateUserValidation, validateRequest, updateUserByAdmin);
router.delete('/:id', authorize('ADMIN'), deleteUserByAdmin);

module.exports = router;
