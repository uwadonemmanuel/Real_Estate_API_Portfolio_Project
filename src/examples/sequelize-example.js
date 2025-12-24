/**
 * Sequelize Example Implementation
 * This demonstrates an alternative ORM approach using Sequelize
 * Note: This is a reference implementation, not actively used in the main application
 */

const { Sequelize, DataTypes } = require('sequelize');

// Sequelize connection
const sequelize = new Sequelize(
  process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/realestate_db',
  {
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  }
);

// User Model
const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('USER', 'AGENT', 'ADMIN'),
      defaultValue: 'USER',
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'users',
    timestamps: true,
  }
);

// Property Model
const Property = sequelize.define(
  'Property',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('APARTMENT', 'HOUSE', 'VILLA', 'OFFICE', 'LAND', 'COMMERCIAL'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('AVAILABLE', 'SOLD', 'RENTED', 'PENDING'),
      defaultValue: 'AVAILABLE',
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING,
      defaultValue: 'Nigeria',
    },
    bedrooms: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    bathrooms: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    area: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    images: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    features: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    agentId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    tableName: 'properties',
    timestamps: true,
  }
);

// Define associations
Property.belongsTo(User, { foreignKey: 'agentId', as: 'agent' });
User.hasMany(Property, { foreignKey: 'agentId', as: 'properties' });

// Example: Get properties with Sequelize
const getPropertiesSequelize = async (filters = {}) => {
  const where = {};

  if (filters.type) where.type = filters.type;
  if (filters.status) where.status = filters.status;
  if (filters.city) where.city = { [Sequelize.Op.iLike]: `%${filters.city}%` };
  if (filters.minPrice || filters.maxPrice) {
    where.price = {};
    if (filters.minPrice) where.price[Sequelize.Op.gte] = filters.minPrice;
    if (filters.maxPrice) where.price[Sequelize.Op.lte] = filters.maxPrice;
  }

  return await Property.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: 'agent',
        attributes: ['id', 'name', 'email', 'phone'],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit: filters.take || 10,
    offset: filters.skip || 0,
  });
};

// Example: Create property with Sequelize
const createPropertySequelize = async (propertyData) => {
  return await Property.create(propertyData, {
    include: [
      {
        model: User,
        as: 'agent',
      },
    ],
  });
};

// Example: Update property with Sequelize
const updatePropertySequelize = async (id, updateData) => {
  const property = await Property.findByPk(id, {
    include: [
      {
        model: User,
        as: 'agent',
      },
    ],
  });

  if (!property) {
    throw new Error('Property not found');
  }

  await property.update(updateData);
  return property.reload();
};

// Example: Complex query with Sequelize
const getPropertyStatsSequelize = async () => {
  return await Property.findAll({
    attributes: [
      'type',
      [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
      [Sequelize.fn('AVG', Sequelize.col('price')), 'avgPrice'],
      [Sequelize.fn('MIN', Sequelize.col('price')), 'minPrice'],
      [Sequelize.fn('MAX', Sequelize.col('price')), 'maxPrice'],
    ],
    group: ['type'],
    raw: true,
  });
};

// Test connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Sequelize connection established successfully');
  } catch (error) {
    console.error('❌ Unable to connect to database:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Property,
  getPropertiesSequelize,
  createPropertySequelize,
  updatePropertySequelize,
  getPropertyStatsSequelize,
  testConnection,
};

