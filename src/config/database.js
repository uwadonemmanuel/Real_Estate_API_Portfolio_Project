const { PrismaClient } = require('@prisma/client');
const mongoose = require('mongoose');
const Redis = require('ioredis');

// Prisma Client (PostgreSQL)
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

// MongoDB Connection
let mongoConnection = null;

const connectMongoDB = async () => {
  try {
    if (!mongoConnection) {
      mongoConnection = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ MongoDB connected successfully');
    }
    return mongoConnection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
};

// Redis Client
let redisClient = null;

const getRedisClient = () => {
  if (!redisClient) {
    redisClient = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis connected successfully');
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis connection error:', err);
    });
  }
  return redisClient;
};

// Database connection initialization
const connectDatabases = async () => {
  try {
    // Test Prisma connection
    await prisma.$connect();
    console.log('✅ PostgreSQL (Prisma) connected successfully');

    // Connect MongoDB
    await connectMongoDB();

    // Initialize Redis
    getRedisClient();

    return { prisma, mongoConnection, redis: getRedisClient() };
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
};

// Graceful shutdown
const disconnectDatabases = async () => {
  try {
    await prisma.$disconnect();
    if (mongoConnection) {
      await mongoose.disconnect();
    }
    if (redisClient) {
      await redisClient.quit();
    }
    console.log('✅ Databases disconnected successfully');
  } catch (error) {
    console.error('❌ Error disconnecting databases:', error);
  }
};

module.exports = {
  prisma,
  connectDatabases,
  disconnectDatabases,
  connectMongoDB,
  getRedisClient,
  mongoose,
};

