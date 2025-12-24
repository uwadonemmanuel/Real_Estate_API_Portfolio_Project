# Real Estate API - Portfolio Project

A high-performance, production-ready Real Estate Backend API demonstrating expertise in Node.js, PostgreSQL, MongoDB, Prisma, TypeORM, Sequelize, Redis, JWT authentication, and RBAC.

## 🚀 Features

- **RESTful API** with Express.js
- **PostgreSQL** database with **Prisma ORM** (primary)
- **MongoDB** for analytics and logging
- **Redis** for caching, rate-limiting, and session management
- **JWT Authentication** with refresh tokens
- **Role-Based Access Control (RBAC)** - Admin, Agent, User roles
- **Comprehensive Testing** with Jest
- **Docker** support with docker-compose
- **CI/CD** ready with GitHub Actions
- **TypeORM & Sequelize** examples as alternative ORM implementations
- **Performance Optimizations** - Query optimization, caching, indexing
- **Security** - Helmet, CORS, rate limiting, input validation
- **Logging** - Winston logger with MongoDB storage

## 📋 Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 15
- MongoDB >= 7
- Redis >= 7
- Docker & Docker Compose (optional)

## 🛠️ Installation

### Option 1: Using Docker (Recommended)

1. Clone the repository:
```bash
git clone <repository-url>
cd real-estate-api
```

2. Copy environment file:
```bash
cp env.example .env
```

3. Start all services with Docker Compose:
```bash
docker-compose up -d
```

4. Run database migrations:
```bash
docker-compose exec app npx prisma migrate dev
```

5. Generate Prisma Client:
```bash
docker-compose exec app npx prisma generate
```

The API will be available at `http://localhost:3000`

### Option 2: Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd real-estate-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp env.example .env
# Edit .env with your database credentials
```

4. Start PostgreSQL, MongoDB, and Redis services

5. Run database migrations:
```bash
npx prisma migrate dev
```

6. Generate Prisma Client:
```bash
npx prisma generate
```

7. Start the development server:
```bash
npm run dev
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "SecurePass123!",
  "phone": "08012345678"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

#### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "<refresh-token>"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
Content-Type: application/json

{
  "refreshToken": "<refresh-token>"
}
```

### Property Endpoints

#### Get All Properties
```http
GET /api/properties?page=1&limit=10&type=APARTMENT&city=Lagos&minPrice=1000000&maxPrice=100000000
```

Query Parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `type` - Property type (APARTMENT, HOUSE, VILLA, OFFICE, LAND, COMMERCIAL)
- `status` - Property status (AVAILABLE, SOLD, RENTED, PENDING)
- `city` - Filter by city
- `state` - Filter by state
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `minBedrooms` - Minimum bedrooms
- `maxBedrooms` - Maximum bedrooms
- `search` - Search in title, description, location
- `sortBy` - Sort field (default: createdAt)
- `sortOrder` - Sort order (asc/desc, default: desc)

#### Get Property by ID
```http
GET /api/properties/:id
```

#### Create Property (Agent/Admin only)
```http
POST /api/properties
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Luxury Apartment in Lagos",
  "description": "Beautiful 3-bedroom apartment...",
  "type": "APARTMENT",
  "price": 50000000,
  "location": "Victoria Island",
  "city": "Lagos",
  "state": "Lagos",
  "bedrooms": 3,
  "bathrooms": 2,
  "area": 150,
  "images": ["https://example.com/image1.jpg"],
  "features": ["Swimming Pool", "Gym", "Parking"]
}
```

#### Update Property (Agent/Admin only)
```http
PUT /api/properties/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "price": 55000000
}
```

#### Delete Property (Agent/Admin only)
```http
DELETE /api/properties/:id
Authorization: Bearer <token>
```

### Booking Endpoints

#### Get All Bookings
```http
GET /api/bookings?page=1&limit=10&status=PENDING
Authorization: Bearer <token>
```

#### Get Booking by ID
```http
GET /api/bookings/:id
Authorization: Bearer <token>
```

#### Create Booking
```http
POST /api/bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "propertyId": "uuid-here",
  "visitDate": "2024-12-25T10:00:00Z",
  "notes": "Interested in viewing"
}
```

#### Update Booking
```http
PUT /api/bookings/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "CONFIRMED",
  "visitDate": "2024-12-25T10:00:00Z"
}
```

#### Delete Booking
```http
DELETE /api/bookings/:id
Authorization: Bearer <token>
```

### Favorite Endpoints

#### Get Favorites
```http
GET /api/favorites
Authorization: Bearer <token>
```

#### Add to Favorites
```http
POST /api/favorites
Authorization: Bearer <token>
Content-Type: application/json

{
  "propertyId": "uuid-here"
}
```

#### Remove from Favorites
```http
DELETE /api/favorites/:propertyId
Authorization: Bearer <token>
```

### Analytics Endpoints (Admin only)

#### Get Dashboard
```http
GET /api/analytics/dashboard?startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <admin-token>
```

#### Get API Logs
```http
GET /api/analytics/logs?page=1&limit=50&statusCode=200
Authorization: Bearer <admin-token>
```

## 🧪 Testing

Run tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

Run tests in watch mode:
```bash
npm run test:watch
```

## 🏗️ Project Structure

```
real-estate-api/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js  # Database connections
│   │   └── logger.js    # Winston logger
│   ├── controllers/     # Request handlers
│   │   ├── authController.js
│   │   ├── propertyController.js
│   │   ├── bookingController.js
│   │   ├── favoriteController.js
│   │   └── analyticsController.js
│   ├── middleware/       # Express middleware
│   │   ├── auth.js      # JWT & RBAC
│   │   ├── cache.js     # Redis caching
│   │   ├── errorHandler.js
│   │   ├── rateLimiter.js
│   │   └── requestLogger.js
│   ├── models/          # Database models
│   │   └── mongodb/     # MongoDB models (Mongoose)
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   │   ├── jwt.js
│   │   └── validators.js
│   ├── examples/        # TypeORM & Sequelize examples
│   ├── tests/           # Test files
│   └── server.js        # Express app entry point
├── prisma/
│   └── schema.prisma    # Prisma schema
├── docker-compose.yml   # Docker services
├── Dockerfile          # Docker image
└── package.json
```

## 🔐 Security Features

- **JWT Authentication** with access and refresh tokens
- **Role-Based Access Control (RBAC)** - Admin, Agent, User
- **Rate Limiting** - Prevents abuse and DDoS
- **Input Validation** - Express-validator
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Password Hashing** - bcryptjs
- **Token Blacklisting** - Redis-based logout

## ⚡ Performance Features

- **Redis Caching** - Reduces database load
- **Database Indexing** - Optimized queries
- **Query Optimization** - Efficient Prisma queries
- **Connection Pooling** - Database connection management
- **Compression** - Response compression
- **Pagination** - Efficient data retrieval

## 🗄️ Database Schema

### PostgreSQL (Prisma)
- **Users** - User accounts with roles
- **Properties** - Real estate listings
- **Bookings** - Property viewing appointments
- **Favorites** - User favorite properties

### MongoDB (Mongoose)
- **Analytics** - Event tracking
- **ApiLogs** - API request logs

## 🐳 Docker Commands

Start services:
```bash
docker-compose up -d
```

Stop services:
```bash
docker-compose down
```

View logs:
```bash
docker-compose logs -f app
```

Run migrations:
```bash
docker-compose exec app npx prisma migrate dev
```

Access Prisma Studio:
```bash
docker-compose exec app npx prisma studio
```

## 🔧 Environment Variables

See `env.example` for all available environment variables.

Key variables:
- `DATABASE_URL` - PostgreSQL connection string
- `MONGODB_URI` - MongoDB connection string
- `REDIS_HOST` - Redis host
- `JWT_SECRET` - JWT signing secret
- `NODE_ENV` - Environment (development/production)

## 📊 Technologies Used

- **Runtime**: Node.js
- **Framework**: Express.js
- **PostgreSQL ORM**: Prisma (primary), TypeORM, Sequelize (examples)
- **MongoDB ODM**: Mongoose
- **Cache/Session**: Redis
- **Authentication**: JWT
- **Testing**: Jest, Supertest
- **Validation**: Express-validator
- **Logging**: Winston
- **Security**: Helmet, CORS, bcryptjs
- **Containerization**: Docker

## 🚀 Deployment

### Production Checklist

1. Set strong JWT secrets
2. Configure CORS origins
3. Use environment-specific database URLs
4. Enable production logging
5. Set up monitoring
6. Configure SSL/TLS
7. Set up backup strategy
8. Configure rate limits appropriately

## 📝 License

MIT

## 👤 Author

**Talent**
- Email: emmanueluwadone@gmail.com
- Location: Lagos, Nigeria

## 🙏 Acknowledgments

This portfolio project demonstrates expertise in:
- High-performance backend development
- Scalable API architecture
- Database design and optimization
- Security best practices
- DevOps and CI/CD
- Testing and quality assurance

---

**Note**: This is a portfolio project demonstrating backend development skills. For production use, additional security measures, monitoring, and optimizations should be implemented.

