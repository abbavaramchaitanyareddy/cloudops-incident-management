const mongoose = require('mongoose');
const User = require('../models/User');
const Incident = require('../models/Incident');

/**
 * @desc    Get all users with incident metrics (Admin only)
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();

    const [createdCounts, assignedCounts] = await Promise.all([
      Incident.aggregate([{ $group: { _id: '$createdBy', count: { $sum: 1 } } }]),
      Incident.aggregate([
        { $match: { assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
      ]),
    ]);

    const createdMap = createdCounts.reduce((acc, item) => {
      acc[item._id?.toString()] = item.count;
      return acc;
    }, {});

    const assignedMap = assignedCounts.reduce((acc, item) => {
      acc[item._id?.toString()] = item.count;
      return acc;
    }, {});

    const enrichedUsers = users.map((u) => ({
      ...u,
      incidentsCreated: createdMap[u._id.toString()] || 0,
      incidentsAssigned: assignedMap[u._id.toString()] || 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        users: enrichedUsers,
        total: enrichedUsers.length,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get active team members for incident assignment dropdown
 * @route   GET /api/users/assignees
 * @access  Private
 */
const getAssignees = async (req, res, next) => {
  try {
    const users = await User.find({ isActive: true })
      .select('name role department jobTitle')
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: { users },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get logged-in user's profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password').lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    const [createdCount, assignedCount, resolvedAssignedCount] = await Promise.all([
      Incident.countDocuments({ createdBy: req.user._id }),
      Incident.countDocuments({ assignedTo: req.user._id }),
      Incident.countDocuments({ assignedTo: req.user._id, status: 'RESOLVED' }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        user,
        stats: {
          createdCount,
          assignedCount,
          resolvedAssignedCount,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update logged-in user's profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, email, department, jobTitle } = req.body;

    if (name !== undefined) {
      user.name = name.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase().trim();
      if (normalizedEmail !== user.email) {
        const exists = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
        if (exists) {
          return res.status(409).json({
            success: false,
            message: 'That email address is already in use by another account.',
          });
        }
        user.email = normalizedEmail;
      }
    }

    if (department !== undefined) {
      user.department = department.trim();
    }

    if (jobTitle !== undefined) {
      user.jobTitle = jobTitle.trim();
    }

    // Security: never allow self role escalation or toggling isActive via profile endpoint
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          jobTitle: user.jobTitle,
          isActive: user.isActive,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          lastLoginAt: user.lastLoginAt,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Admin update user role / active status / metadata
 * @route   PATCH /api/users/:id
 * @access  Private/Admin
 */
const updateUserByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format.',
      });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { role, isActive, department, jobTitle } = req.body;

    // Prevent admin from locking themselves out
    if (targetUser._id.toString() === req.user._id.toString()) {
      if (role && role !== 'ADMIN') {
        return res.status(400).json({
          success: false,
          message: 'You cannot demote your own administrator account.',
        });
      }
      if (isActive === false) {
        return res.status(400).json({
          success: false,
          message: 'You cannot deactivate your own account.',
        });
      }
    }

    if (role && User.ROLES.includes(role)) {
      targetUser.role = role;
    }

    if (typeof isActive === 'boolean') {
      targetUser.isActive = isActive;
    }

    if (department !== undefined) {
      targetUser.department = department.trim();
    }

    if (jobTitle !== undefined) {
      targetUser.jobTitle = jobTitle.trim();
    }

    await targetUser.save();

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      data: { user: targetUser },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Admin delete a user
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUserByAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format.',
      });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account.',
      });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Unassign any incidents assigned to deleted user
    await Incident.updateMany({ assignedTo: targetUser._id }, { $set: { assignedTo: null } });
    await targetUser.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully.',
      data: { id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getUsers,
  getAssignees,
  getProfile,
  updateProfile,
  updateUserByAdmin,
  deleteUserByAdmin,
};
