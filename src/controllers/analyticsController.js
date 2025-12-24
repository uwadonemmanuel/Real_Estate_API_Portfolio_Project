const Analytics = require('../models/mongodb/Analytics');
const ApiLog = require('../models/mongodb/ApiLog');
const { prisma } = require('../config/database');

// Get analytics dashboard data (Admin only)
const getDashboard = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.timestamp = {};
      if (startDate) dateFilter.timestamp.$gte = new Date(startDate);
      if (endDate) dateFilter.timestamp.$lte = new Date(endDate);
    }

    // Get event counts
    const eventCounts = await Analytics.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get property views
    const propertyViews = await Analytics.countDocuments({
      eventType: 'PROPERTY_VIEW',
      ...dateFilter,
    });

    // Get property searches
    const propertySearches = await Analytics.countDocuments({
      eventType: 'PROPERTY_SEARCH',
      ...dateFilter,
    });

    // Get bookings created
    const bookingsCreated = await Analytics.countDocuments({
      eventType: 'BOOKING_CREATED',
      ...dateFilter,
    });

    // Get user signups
    const userSignups = await Analytics.countDocuments({
      eventType: 'USER_SIGNUP',
      ...dateFilter,
    });

    // Get total properties, users, bookings from PostgreSQL
    const [totalProperties, totalUsers, totalBookings] = await Promise.all([
      prisma.property.count(),
      prisma.user.count(),
      prisma.booking.count(),
    ]);

    // Get popular properties (most viewed)
    const popularProperties = await Analytics.aggregate([
      {
        $match: {
          eventType: 'PROPERTY_VIEW',
          ...dateFilter,
        },
      },
      {
        $group: {
          _id: '$propertyId',
          views: { $sum: 1 },
        },
      },
      { $sort: { views: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        eventCounts,
        metrics: {
          propertyViews,
          propertySearches,
          bookingsCreated,
          userSignups,
          totalProperties,
          totalUsers,
          totalBookings,
        },
        popularProperties,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get API logs (Admin only)
const getApiLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, statusCode, path, startDate, endDate } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {};
    if (statusCode) filter.statusCode = parseInt(statusCode);
    if (path) filter.path = { $regex: path, $options: 'i' };
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const [logs, total] = await Promise.all([
      ApiLog.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      ApiLog.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getApiLogs,
};

