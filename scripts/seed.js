const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin1234!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@realestate.com' },
    update: {},
    create: {
      email: 'admin@realestate.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      phone: '08011111111',
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create agent user
  const agentPassword = await bcrypt.hash('Agent1234!', 12);
  const agent = await prisma.user.upsert({
    where: { email: 'agent@realestate.com' },
    update: {},
    create: {
      email: 'agent@realestate.com',
      name: 'Agent User',
      password: agentPassword,
      role: 'AGENT',
      phone: '08022222222',
    },
  });
  console.log('✅ Created agent user:', agent.email);

  // Create regular user
  const userPassword = await bcrypt.hash('User1234!', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@realestate.com' },
    update: {},
    create: {
      email: 'user@realestate.com',
      name: 'Regular User',
      password: userPassword,
      role: 'USER',
      phone: '08033333333',
    },
  });
  console.log('✅ Created regular user:', user.email);

  // Create sample properties
  const properties = [
    {
      title: 'Luxury 3-Bedroom Apartment in Victoria Island',
      description:
        'Stunning modern apartment with breathtaking ocean views. Features include marble floors, high-end finishes, and premium amenities.',
      type: 'APARTMENT',
      status: 'AVAILABLE',
      price: 85000000,
      location: 'Victoria Island',
      city: 'Lagos',
      state: 'Lagos',
      bedrooms: 3,
      bathrooms: 2,
      area: 180,
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
      ],
      features: ['Swimming Pool', 'Gym', 'Parking', 'Security', 'Elevator'],
      agentId: agent.id,
    },
    {
      title: 'Spacious 4-Bedroom House in Lekki',
      description:
        'Beautiful family home in a quiet neighborhood. Perfect for families looking for space and comfort.',
      type: 'HOUSE',
      status: 'AVAILABLE',
      price: 120000000,
      location: 'Lekki Phase 1',
      city: 'Lagos',
      state: 'Lagos',
      bedrooms: 4,
      bathrooms: 3,
      area: 350,
      images: [
        'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
      ],
      features: ['Garden', 'Parking', 'Security', 'Maid Quarters'],
      agentId: agent.id,
    },
    {
      title: 'Modern Office Space in Ikeja',
      description:
        'Prime office location with excellent connectivity. Ideal for businesses looking to establish presence in Lagos.',
      type: 'OFFICE',
      status: 'AVAILABLE',
      price: 45000000,
      location: 'Ikeja',
      city: 'Lagos',
      state: 'Lagos',
      area: 500,
      images: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
        'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800',
      ],
      features: ['Parking', 'Security', 'Elevator', 'Conference Room'],
      agentId: agent.id,
    },
    {
      title: 'Luxury Villa in Banana Island',
      description:
        'Exclusive waterfront villa with private dock. The epitome of luxury living in Lagos.',
      type: 'VILLA',
      status: 'AVAILABLE',
      price: 500000000,
      location: 'Banana Island',
      city: 'Lagos',
      state: 'Lagos',
      bedrooms: 5,
      bathrooms: 4,
      area: 800,
      images: [
        'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
      ],
      features: [
        'Private Dock',
        'Swimming Pool',
        'Gym',
        'Home Theater',
        'Security',
        'Garden',
      ],
      agentId: agent.id,
    },
    {
      title: 'Commercial Land in Victoria Island',
      description:
        'Prime commercial land suitable for development. Excellent location with high foot traffic.',
      type: 'LAND',
      status: 'AVAILABLE',
      price: 200000000,
      location: 'Victoria Island',
      city: 'Lagos',
      state: 'Lagos',
      area: 1000,
      images: [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
      ],
      features: ['Prime Location', 'High Traffic', 'Development Ready'],
      agentId: agent.id,
    },
  ];

  for (const propertyData of properties) {
    // Check if property with same title exists
    const existing = await prisma.property.findFirst({
      where: { title: propertyData.title },
    });

    if (!existing) {
      const property = await prisma.property.create({
        data: propertyData,
      });
      console.log(`✅ Created property: ${property.title}`);
    } else {
      console.log(`⏭️  Property already exists: ${propertyData.title}`);
    }
  }

  console.log('🎉 Seeding completed!');
  console.log('\n📝 Test Credentials:');
  console.log('Admin - Email: admin@realestate.com, Password: Admin1234!');
  console.log('Agent - Email: agent@realestate.com, Password: Agent1234!');
  console.log('User - Email: user@realestate.com, Password: User1234!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

