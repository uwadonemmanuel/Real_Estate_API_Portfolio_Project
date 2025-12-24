const { prisma } = require('../config/database');
const Analytics = require('../models/mongodb/Analytics');
const logger = require('../config/logger');

// Get all bookings (with filters)
const getBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, propertyId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = {};

    // Users can only see their own bookings, agents/admins can see all
    if (req.user.role === 'USER') {
      where.userId = req.user.id;
    }

    if (status) where.status = status;
    if (propertyId) where.propertyId = propertyId;

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              type: true,
              price: true,
              location: true,
              city: true,
              images: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        bookings,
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

// Get single booking by ID
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        property: {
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
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    // Check permissions
    if (req.user.role === 'USER' && booking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this booking.',
      });
    }

    res.json({
      success: true,
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// Create new booking
const createBooking = async (req, res, next) => {
  try {
    const { propertyId, visitDate, notes } = req.body;

    // Check if property exists
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found.',
      });
    }

    if (property.status !== 'AVAILABLE') {
      return res.status(400).json({
        success: false,
        message: 'Property is not available for booking.',
      });
    }

    // Check if user already has a pending booking for this property
    const existingBooking = await prisma.booking.findFirst({
      where: {
        propertyId,
        userId: req.user.id,
        status: 'PENDING',
      },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending booking for this property.',
      });
    }

    const booking = await prisma.booking.create({
      data: {
        propertyId,
        userId: req.user.id,
        visitDate: visitDate ? new Date(visitDate) : null,
        notes,
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            type: true,
            price: true,
            location: true,
            city: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    // Log analytics
    try {
      await Analytics.create({
        eventType: 'BOOKING_CREATED',
        userId: req.user.id,
        propertyId,
        metadata: { bookingId: booking.id },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });
    } catch (error) {
      logger.error('Analytics logging error:', error);
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// Update booking status (Agent/Admin only)
const updateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, visitDate, notes } = req.body;

    // Check if booking exists
    const existingBooking = await prisma.booking.findUnique({
      where: { id },
      include: {
        property: true,
      },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    // Check permissions (agent can update bookings for their properties, admin can update any)
    if (req.user.role === 'USER') {
      // Users can only update their own bookings (cancel)
      if (existingBooking.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to update this booking.',
        });
      }
      // Users can only cancel (set status to CANCELLED)
      if (status && status !== 'CANCELLED') {
        return res.status(403).json({
          success: false,
          message: 'You can only cancel your own bookings.',
        });
      }
    } else if (req.user.role === 'AGENT') {
      // Agents can only update bookings for their properties
      if (existingBooking.property.agentId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to update this booking.',
        });
      }
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (visitDate !== undefined) updateData.visitDate = visitDate ? new Date(visitDate) : null;
    if (notes !== undefined) updateData.notes = notes;

    const booking = await prisma.booking.update({
      where: { id },
      data: updateData,
      include: {
        property: {
          select: {
            id: true,
            title: true,
            type: true,
            price: true,
            location: true,
            city: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

// Delete booking
const deleteBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if booking exists
    const existingBooking = await prisma.booking.findUnique({
      where: { id },
    });

    if (!existingBooking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    // Check permissions (users can delete their own, agents/admins can delete any)
    if (req.user.role === 'USER' && existingBooking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this booking.',
      });
    }

    await prisma.booking.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Booking deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  deleteBooking,
};

