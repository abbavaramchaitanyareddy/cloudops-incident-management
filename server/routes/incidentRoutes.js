const express = require('express');
const { body } = require('express-validator');
const {
  getIncidents,
  createIncident,
  getIncidentById,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');
const { protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const Incident = require('../models/Incident');

const router = express.Router();

const createIncidentValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Incident title is required.')
    .isLength({ min: 5, max: 160 })
    .withMessage('Title must be between 5 and 160 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Incident description is required.')
    .isLength({ min: 10, max: 4000 })
    .withMessage('Description must be between 10 and 4000 characters.'),
  body('category')
    .optional()
    .isIn(Incident.CATEGORIES)
    .withMessage('Invalid incident category.'),
  body('priority')
    .optional()
    .isIn(Incident.PRIORITIES)
    .withMessage('Priority must be LOW, MEDIUM, HIGH, or CRITICAL.'),
  body('status')
    .optional()
    .isIn(Incident.STATUSES)
    .withMessage('Status must be OPEN, IN_PROGRESS, or RESOLVED.'),
  body('environment')
    .optional()
    .isIn(['Production', 'Staging', 'Development'])
    .withMessage('Environment must be Production, Staging, or Development.'),
  body('affectedService')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Affected service cannot exceed 120 characters.'),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Resolution notes cannot exceed 3000 characters.'),
];

const updateIncidentValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 160 })
    .withMessage('Title must be between 5 and 160 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 4000 })
    .withMessage('Description must be between 10 and 4000 characters.'),
  body('category')
    .optional()
    .isIn(Incident.CATEGORIES)
    .withMessage('Invalid incident category.'),
  body('priority')
    .optional()
    .isIn(Incident.PRIORITIES)
    .withMessage('Priority must be LOW, MEDIUM, HIGH, or CRITICAL.'),
  body('status')
    .optional()
    .isIn(Incident.STATUSES)
    .withMessage('Status must be OPEN, IN_PROGRESS, or RESOLVED.'),
  body('environment')
    .optional()
    .isIn(['Production', 'Staging', 'Development'])
    .withMessage('Environment must be Production, Staging, or Development.'),
  body('affectedService')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Affected service cannot exceed 120 characters.'),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Resolution notes cannot exceed 3000 characters.'),
];

router.use(protect);

router
  .route('/')
  .get(getIncidents)
  .post(createIncidentValidation, validateRequest, createIncident);

router
  .route('/:id')
  .get(getIncidentById)
  .put(updateIncidentValidation, validateRequest, updateIncident)
  .delete(deleteIncident);

module.exports = router;
