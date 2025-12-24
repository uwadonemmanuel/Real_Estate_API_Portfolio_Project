const { prisma } = require('../config/database');

// Get user's favorites
const getFavorites = async (req, res, next) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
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
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: { favorites },
    });
  } catch (error) {
    next(error);
  }
};

// Add property to favorites
const addFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.body;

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

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        propertyId_userId: {
          propertyId,
          userId: req.user.id,
        },
      },
    });

    if (existingFavorite) {
      return res.status(409).json({
        success: false,
        message: 'Property is already in your favorites.',
      });
    }

    const favorite = await prisma.favorite.create({
      data: {
        propertyId,
        userId: req.user.id,
      },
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
      },
    });

    res.status(201).json({
      success: true,
      message: 'Property added to favorites',
      data: { favorite },
    });
  } catch (error) {
    next(error);
  }
};

// Remove property from favorites
const removeFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.params;

    const favorite = await prisma.favorite.findUnique({
      where: {
        propertyId_userId: {
          propertyId,
          userId: req.user.id,
        },
      },
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found.',
      });
    }

    await prisma.favorite.delete({
      where: {
        propertyId_userId: {
          propertyId,
          userId: req.user.id,
        },
      },
    });

    res.json({
      success: true,
      message: 'Property removed from favorites',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};

