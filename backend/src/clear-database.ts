import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function clearDatabase() {
  console.log('🗑️  Clearing all vehicles from database...');
  
  const deleteResult = await prisma.vehicle.deleteMany({});
  
  console.log(`✅ Deleted ${deleteResult.count} vehicles from database`);
  
  await prisma.$disconnect();
}

clearDatabase().catch(console.error);
