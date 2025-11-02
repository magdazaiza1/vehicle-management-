import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleVehicles = [
  {
    licensePlate: 'ABC-123',
    status: 'AVAILABLE'
  },
  {
    licensePlate: 'DEF-456',
    status: 'IN_USE'
  },
  {
    licensePlate: 'GHI-789',
    status: 'AVAILABLE'
  },
  {
    licensePlate: 'JKL-012',
    status: 'MAINTENANCE'
  },
  {
    licensePlate: 'MNO-345',
    status: 'AVAILABLE'
  },
  {
    licensePlate: 'PQR-678',
    status: 'IN_USE'
  },
  {
    licensePlate: 'STU-901',
    status: 'AVAILABLE'
  },
  {
    licensePlate: 'VWX-234',
    status: 'AVAILABLE'
  },
  {
    licensePlate: 'YZA-567',
    status: 'IN_USE'
  },
  {
    licensePlate: 'BCD-890',
    status: 'AVAILABLE'
  }
];

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...');
    
    // Clear existing data
    await prisma.vehicle.deleteMany();
    console.log('✅ Cleared existing vehicles');
    
    // Add sample vehicles
    for (const vehicle of sampleVehicles) {
      await prisma.vehicle.create({
        data: vehicle
      });
      console.log(`✅ Added vehicle: ${vehicle.licensePlate} (${vehicle.status})`);
    }
    
    console.log('🎉 Database seeded successfully!');
    console.log(`📊 Total vehicles: ${sampleVehicles.length}`);
    
    // Show statistics
    const stats = await prisma.vehicle.groupBy({
      by: ['status'],
      _count: {
        status: true
      }
    });
    
    console.log('\n📈 Vehicle Statistics:');
    stats.forEach(stat => {
      console.log(`  ${stat.status}: ${stat._count.status}`);
    });
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedDatabase()
  .then(() => {
    console.log('✅ Seed completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  });
