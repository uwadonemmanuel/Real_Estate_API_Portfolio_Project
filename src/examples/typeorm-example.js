/**
 * TypeORM Example Implementation
 * This demonstrates an alternative ORM approach using TypeORM
 * Note: This is a reference implementation, not actively used in the main application
 */

const { DataSource } = require('typeorm');
const { User, Property, Booking } = require('./entities/typeorm-entities');

// TypeORM DataSource configuration
const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'realestate_db',
  entities: [User, Property, Booking],
  synchronize: false, // Never use in production
  logging: process.env.NODE_ENV === 'development',
});

// Example: Get properties with TypeORM
const getPropertiesTypeORM = async (filters = {}) => {
  const propertyRepository = AppDataSource.getRepository(Property);

  const queryBuilder = propertyRepository.createQueryBuilder('property');

  if (filters.type) {
    queryBuilder.andWhere('property.type = :type', { type: filters.type });
  }

  if (filters.city) {
    queryBuilder.andWhere('property.city ILIKE :city', { city: `%${filters.city}%` });
  }

  if (filters.minPrice) {
    queryBuilder.andWhere('property.price >= :minPrice', { minPrice: filters.minPrice });
  }

  if (filters.maxPrice) {
    queryBuilder.andWhere('property.price <= :maxPrice', { maxPrice: filters.maxPrice });
  }

  queryBuilder
    .leftJoinAndSelect('property.agent', 'agent')
    .orderBy('property.createdAt', 'DESC')
    .skip(filters.skip || 0)
    .take(filters.take || 10);

  return await queryBuilder.getManyAndCount();
};

// Example: Create property with TypeORM
const createPropertyTypeORM = async (propertyData) => {
  const propertyRepository = AppDataSource.getRepository(Property);
  const property = propertyRepository.create(propertyData);
  return await propertyRepository.save(property);
};

// Example: Update property with TypeORM
const updatePropertyTypeORM = async (id, updateData) => {
  const propertyRepository = AppDataSource.getRepository(Property);
  await propertyRepository.update(id, updateData);
  return await propertyRepository.findOne({ where: { id }, relations: ['agent'] });
};

// Example: Complex query with joins and aggregations
const getPropertyStatsTypeORM = async () => {
  const propertyRepository = AppDataSource.getRepository(Property);

  return await propertyRepository
    .createQueryBuilder('property')
    .select('property.type', 'type')
    .addSelect('COUNT(property.id)', 'count')
    .addSelect('AVG(property.price)', 'avgPrice')
    .addSelect('MIN(property.price)', 'minPrice')
    .addSelect('MAX(property.price)', 'maxPrice')
    .groupBy('property.type')
    .getRawMany();
};

module.exports = {
  AppDataSource,
  getPropertiesTypeORM,
  createPropertyTypeORM,
  updatePropertyTypeORM,
  getPropertyStatsTypeORM,
};

