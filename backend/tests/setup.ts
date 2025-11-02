// Test setup file
import { prisma } from '../src/database/prisma';

// Clean up database before each test
beforeEach(async () => {
  await prisma.vehicle.deleteMany();
});

// Clean up after all tests
afterAll(async () => {
  await prisma.vehicle.deleteMany();
  await prisma.$disconnect();
});
