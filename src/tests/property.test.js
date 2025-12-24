const request = require('supertest');
const app = require('../server');
const { prisma } = require('../config/database');
const bcrypt = require('bcryptjs');

describe('Property API', () => {
  let agentToken;
  let adminToken;
  let userToken;
  let testAgent;
  let testAdmin;
  let testUser;
  let testProperty;

  beforeAll(async () => {
    // Create test users
    const hashedPassword = await bcrypt.hash('Test1234!', 12);

    testAgent = await prisma.user.create({
      data: {
        email: 'agent@test.com',
        name: 'Test Agent',
        password: hashedPassword,
        role: 'AGENT',
      },
    });

    testAdmin = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        name: 'Test Admin',
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    testUser = await prisma.user.create({
      data: {
        email: 'user@test.com',
        name: 'Test User',
        password: hashedPassword,
        role: 'USER',
      },
    });

    // Login to get tokens
    const agentLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'agent@test.com',
        password: 'Test1234!',
      });
    agentToken = agentLogin.body.data.token;

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'Test1234!',
      });
    adminToken = adminLogin.body.data.token;

    const userLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'user@test.com',
        password: 'Test1234!',
      });
    userToken = userLogin.body.data.token;
  });

  afterAll(async () => {
    // Clean up
    await prisma.property.deleteMany({
      where: {
        agentId: {
          in: [testAgent.id, testAdmin.id],
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: {
          in: ['agent@test.com', 'admin@test.com', 'user@test.com'],
        },
      },
    });
    await prisma.$disconnect();
  });

  describe('POST /api/properties', () => {
    it('should create property as agent', async () => {
      const response = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          title: 'Luxury Apartment in Lagos',
          description: 'Beautiful 3-bedroom apartment with modern amenities',
          type: 'APARTMENT',
          price: 50000000,
          location: 'Victoria Island',
          city: 'Lagos',
          state: 'Lagos',
          bedrooms: 3,
          bathrooms: 2,
          area: 150,
          images: ['https://example.com/image1.jpg'],
          features: ['Swimming Pool', 'Gym', 'Parking'],
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.property.title).toBe('Luxury Apartment in Lagos');
      testProperty = response.body.data.property;
    });

    it('should fail as regular user', async () => {
      const response = await request(app)
        .post('/api/properties')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Test Property',
          description: 'Test description',
          type: 'APARTMENT',
          price: 1000000,
          location: 'Test Location',
          city: 'Lagos',
          state: 'Lagos',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/properties', () => {
    it('should get all properties', async () => {
      const response = await request(app).get('/api/properties');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.properties).toBeInstanceOf(Array);
      expect(response.body.data.pagination).toHaveProperty('total');
    });

    it('should filter properties by type', async () => {
      const response = await request(app).get('/api/properties?type=APARTMENT');

      expect(response.status).toBe(200);
      expect(response.body.data.properties.every((p) => p.type === 'APARTMENT')).toBe(true);
    });

    it('should filter properties by price range', async () => {
      const response = await request(app).get('/api/properties?minPrice=1000000&maxPrice=100000000');

      expect(response.status).toBe(200);
      expect(
        response.body.data.properties.every(
          (p) => p.price >= 1000000 && p.price <= 100000000
        )
      ).toBe(true);
    });
  });

  describe('GET /api/properties/:id', () => {
    it('should get property by id', async () => {
      const response = await request(app).get(`/api/properties/${testProperty.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.property.id).toBe(testProperty.id);
    });

    it('should return 404 for non-existent property', async () => {
      const response = await request(app).get('/api/properties/00000000-0000-0000-0000-000000000000');

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/properties/:id', () => {
    it('should update property as agent (owner)', async () => {
      const response = await request(app)
        .put(`/api/properties/${testProperty.id}`)
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          title: 'Updated Luxury Apartment',
          price: 55000000,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.property.title).toBe('Updated Luxury Apartment');
      expect(response.body.data.property.price).toBe(55000000);
    });

    it('should fail to update as regular user', async () => {
      const response = await request(app)
        .put(`/api/properties/${testProperty.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Hacked Title',
        });

      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /api/properties/:id', () => {
    it('should delete property as agent (owner)', async () => {
      const response = await request(app)
        .delete(`/api/properties/${testProperty.id}`)
        .set('Authorization', `Bearer ${agentToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

