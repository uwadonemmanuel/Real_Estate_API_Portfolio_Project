const { prisma } = require('../config/database');
const { clearCache } = require('../middleware/cache');
const Analytics = require('../models/mongodb/Analytics');
const logger = require('../config/logger');

// Get all properties with filtering, sorting, and pagination
const getProperties = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      status,
      city,
      state,
      minPrice,
      maxPrice,
      minBedrooms,
      maxBedrooms,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search,
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Build where clause
    const where = {};

    if (type) where.type = type;
    if (status) where.status = status;
    if (city) where.city = { contains: city, mode: 'insensitive' };
    if (state) where.state = { contains: state, mode: 'insensitive' };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (minBedrooms || maxBedrooms) {
      where.bedrooms = {};
      if (minBedrooms) where.bedrooms.gte = parseInt(minBedrooms);
      if (maxBedrooms) where.bedrooms.lte = parseInt(maxBedrooms);
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Build orderBy
    const orderBy = {};
    orderBy[sortBy] = sortOrder;

    // Execute query
    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      }),
      prisma.property.count({ where }),
    ]);

    // Log analytics
    try {
      await Analytics.create({
        eventType: 'PROPERTY_SEARCH',
        userId: req.user?.id,
        metadata: { filters: where, totalResults: total },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
    } catch (error) {
      logger.error('Analytics logging error:', error);
    }

    res.json({
      success: true,
      data: {
        properties,
        pagination: {
          page: parseInt(page),
          limit: take,
          total,
          totalPages: Math.ceil(total / take),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single property by ID
const getPropertyById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    // Log analytics
    try {
      await Analytics.create({
        eventType: 'PROPERTY_VIEW',
        userId: req.user?.id,
        propertyId: id,
        metadata: { propertyTitle: property.title },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
    } catch (error) {
      logger.error('Analytics logging error:', error);
    }

    res.json({
      success: true,
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

// Create new property (Agent/Admin only)
const createProperty = async (req, res, next) => {
  try {
    const propertyData = {
      ...req.body,
      agentId: req.user.id,
    };

    const property = await prisma.property.create({
      data: propertyData,
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    // Clear cache
    await clearCache('/api/properties');

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

// Update property (Agent/Admin only, and only own properties unless admin)
const updateProperty = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if property exists
    const existingProperty = await prisma.property.findUnique({
      where: { id },
    });

    if (!existingProperty) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    // Check permissions (admin can update any, agent can only update own)
    if (req.user.role !== 'ADMIN' && existingProperty.agentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this property.',
      });
    }

    const property = await prisma.property.update({
      where: { id },
      data: req.body,
      include: {
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    // Clear cache
    await clearCache('/api/properties');
    await clearCache(`/api/properties/${id}`);

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: { property },
    });
  } catch (error) {
    next(error);
  }
};

// Delete property (Agent/Admin only, and only own properties unless admin)
const deleteProperty = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if property exists
    const existingProperty = await prisma.property.findUnique({
      where: { id },
    });

    if (!existingProperty) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    // Check permissions
    if (req.user.role !== 'ADMIN' && existingProperty.agentId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this property.',
      });
    }

    await prisma.property.delete({
      where: { id },
    });

    // Clear cache
    await clearCache('/api/properties');
    await clearCache(`/api/properties/${id}`);

    res.json({
      success: true,
      message: 'Property deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
};

