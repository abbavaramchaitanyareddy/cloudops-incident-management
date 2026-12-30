const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const User = require('../models/User');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const populateIncident = (query) =>
  query
    .populate('createdBy', 'name email role department jobTitle')
    .populate('assignedTo', 'name email role department jobTitle');

const canModifyIncident = (incident, user) => {
  if (user.role === 'ADMIN') return true;
  const creatorId = incident.createdBy?._id?.toString() || incident.createdBy?.toString();
  const assigneeId = incident.assignedTo?._id?.toString() || incident.assignedTo?.toString();
  return creatorId === user._id.toString() || assigneeId === user._id.toString();
};

const canDeleteIncident = (incident, user) => {
  if (user.role === 'ADMIN') return true;
  const creatorId = incident.createdBy?._id?.toString() || incident.createdBy?.toString();
  return creatorId === user._id.toString();
};

/**
 * @desc    Get paginated list of incidents with search, filter, and sort
 * @route   GET /api/incidents
 * @access  Private
 */
const getIncidents = async (req, res, next) => {
  try {
    const {
      search = '',
      status,
      priority,
      category,
      environment,
      assignedTo,
      mine,
      sort = 'newest',
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      const safeSearch = escapeRegex(search.trim());
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { incidentKey: { $regex: safeSearch, $options: 'i' } },
        { affectedService: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (status && Incident.STATUSES.includes(status)) {
      filter.status = status;
    }

    if (priority && Incident.PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }

    if (category && Incident.CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (environment && ['Production', 'Staging', 'Development'].includes(environment)) {
      filter.environment = environment;
    }

    if (assignedTo === 'unassigned') {
      filter.assignedTo = null;
    } else if (assignedTo && mongoose.Types.ObjectId.isValid(assignedTo)) {
      filter.assignedTo = assignedTo;
    }

    if (mine === 'true') {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }],
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    let sortObj = { createdAt: -1 };
    if (sort === 'oldest') {
      sortObj = { createdAt: 1 };
    } else if (sort === 'updated') {
      sortObj = { updatedAt: -1 };
    }

    const [incidents, total] = await Promise.all([
      populateIncident(Incident.find(filter).sort(sortObj).skip(skip).limit(limitNum)).lean(),
      Incident.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limitNum));

    return res.status(200).json({
      success: true,
      data: {
        incidents,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new incident
 * @route   POST /api/incidents
 * @access  Private
 */
const createIncident = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      status,
      environment,
      affectedService,
      assignedTo,
      resolutionNotes,
    } = req.body;

    let validAssignee = null;
    if (assignedTo) {
      if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid assignedTo user ID.',
        });
      }
      const assignee = await User.findById(assignedTo).select('_id isActive');
      if (!assignee) {
        return res.status(404).json({
          success: false,
          message: 'Assigned user not found.',
        });
      }
      validAssignee = assignee._id;
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      category: category || 'Compute',
      priority: priority || 'MEDIUM',
      status: status || 'OPEN',
      environment: environment || 'Production',
      affectedService: affectedService?.trim() || '',
      assignedTo: validAssignee,
      createdBy: req.user._id,
      resolutionNotes: resolutionNotes?.trim() || '',
    });

    const populated = await populateIncident(Incident.findById(incident._id)).lean();

    return res.status(201).json({
      success: true,
      message: 'Incident created successfully.',
      data: {
        incident: populated,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single incident details
 * @route   GET /api/incidents/:id
 * @access  Private
 */
const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID format.',
      });
    }

    const incident = await populateIncident(Incident.findById(id)).lean();
    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        incident,
        permissions: {
          canEdit: canModifyIncident(incident, req.user),
          canDelete: canDeleteIncident(incident, req.user),
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update an incident
 * @route   PUT /api/incidents/:id
 * @access  Private (ADMIN, creator, or assignee)
 */
const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID format.',
      });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      });
    }

    if (!canModifyIncident(incident, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to edit this incident. Only admins, the creator, or the assignee can update it.',
      });
    }

    const allowedFields = [
      'title',
      'description',
      'category',
      'priority',
      'status',
      'environment',
      'affectedService',
      'resolutionNotes',
    ];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field) && req.body[field] !== undefined) {
        incident[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    });

    if (Object.prototype.hasOwnProperty.call(req.body, 'assignedTo')) {
      const { assignedTo } = req.body;
      if (!assignedTo) {
        incident.assignedTo = null;
      } else {
        if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid assignedTo user ID.',
          });
        }
        const assignee = await User.findById(assignedTo).select('_id');
        if (!assignee) {
          return res.status(404).json({
            success: false,
            message: 'Assigned user not found.',
          });
        }
        incident.assignedTo = assignee._id;
      }
    }

    await incident.save();
    const updated = await populateIncident(Incident.findById(incident._id)).lean();

    return res.status(200).json({
      success: true,
      message: 'Incident updated successfully.',
      data: {
        incident: updated,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete an incident
 * @route   DELETE /api/incidents/:id
 * @access  Private (ADMIN or creator)
 */
const deleteIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID format.',
      });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found.',
      });
    }

    if (!canDeleteIncident(incident, req.user)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this incident. Only admins or the creator can delete it.',
      });
    }

    await incident.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Incident deleted successfully.',
      data: { id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getIncidents,
  createIncident,
  getIncidentById,
  updateIncident,
  deleteIncident,
};
