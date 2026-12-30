const Incident = require('../models/Incident');
const User = require('../models/User');

/**
 * @desc    Get aggregated dashboard statistics and recent incidents
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalIncidents,
      openIncidents,
      inProgressIncidents,
      resolvedIncidents,
      criticalIncidents,
      activeCriticalIncidents,
      priorityAggregation,
      statusAggregation,
      categoryAggregation,
      environmentAggregation,
      recentIncidents,
      teamCount,
      resolutionAvgAgg,
      trendAggregation,
    ] = await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: 'OPEN' }),
      Incident.countDocuments({ status: 'IN_PROGRESS' }),
      Incident.countDocuments({ status: 'RESOLVED' }),
      Incident.countDocuments({ priority: 'CRITICAL' }),
      Incident.countDocuments({ priority: 'CRITICAL', status: { $ne: 'RESOLVED' } }),
      Incident.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Incident.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Incident.aggregate([{ $group: { _id: '$environment', count: { $sum: 1 } } }]),
      Incident.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('createdBy', 'name email role')
        .populate('assignedTo', 'name email role')
        .lean(),
      User.countDocuments({ isActive: true }),
      Incident.aggregate([
        { $match: { status: 'RESOLVED', resolvedAt: { $ne: null } } },
        {
          $project: {
            hours: {
              $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
            },
          },
        },
        { $group: { _id: null, avgHours: { $avg: '$hours' } } },
      ]),
      Incident.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            created: { $sum: 1 },
            resolved: {
              $sum: { $cond: [{ $eq: ['$status', 'RESOLVED'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const priorityMap = priorityAggregation.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const statusMap = statusAggregation.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const byPriority = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((priority) => ({
      priority,
      count: priorityMap[priority] || 0,
    }));

    const byStatus = ['OPEN', 'IN_PROGRESS', 'RESOLVED'].map((status) => ({
      status,
      count: statusMap[status] || 0,
    }));

    const byCategory = categoryAggregation.map((item) => ({
      category: item._id,
      count: item.count,
    }));

    const byEnvironment = environmentAggregation.map((item) => ({
      environment: item._id,
      count: item.count,
    }));

    const resolutionRate =
      totalIncidents > 0 ? Math.round((resolvedIncidents / totalIncidents) * 100) : 0;

    const avgResolutionHours = resolutionAvgAgg[0]
      ? Number(resolutionAvgAgg[0].avgHours.toFixed(1))
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalIncidents,
          openIncidents,
          inProgressIncidents,
          resolvedIncidents,
          criticalIncidents,
          activeCriticalIncidents,
          resolutionRate,
          avgResolutionHours,
          teamMembers: teamCount,
        },
        charts: {
          byPriority,
          byStatus,
          byCategory,
          byEnvironment,
          trend: trendAggregation.map((t) => ({
            date: t._id,
            created: t.created,
            resolved: t.resolved,
          })),
        },
        recentIncidents,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getDashboardStats };
