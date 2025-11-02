import { prisma } from './database/prisma';
import { VehicleStatus } from './types/vehicle.types';

const generateLicensePlate = (index: number): string => {
  // Generate format: ABC-123
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const letter1 = letters[Math.floor(index / 676) % 26];
  const letter2 = letters[Math.floor(index / 26) % 26];
  const letter3 = letters[index % 26];
  const numbers = String(index % 1000).padStart(3, '0');
  return `${letter1}${letter2}${letter3}-${numbers}`;
};

const seed5000Vehicles = async () => {
  try {
    console.log('🚀 Starting to seed 5000 vehicles...');
    
    // Clear existing vehicles
    console.log('🗑️  Clearing existing vehicles...');
    await prisma.vehicle.deleteMany({});
    
    const totalVehicles = 5000;
    
    // Calculate 5% maintenance limit
    const maxMaintenance = Math.floor(totalVehicles * 0.05); // 250 vehicles
    
    // Distribute the rest between AVAILABLE and IN_USE
    const maintenanceCount = maxMaintenance;
    const availableCount = Math.floor(totalVehicles * 0.60); // 60% available (3000)
    const inUseCount = totalVehicles - maintenanceCount - availableCount; // 40% - 5% = 35% (1750)
    
    console.log('\n📊 Distribution:');
    console.log(`   Total: ${totalVehicles} vehicles`);
    console.log(`   AVAILABLE: ${availableCount} (${(availableCount/totalVehicles*100).toFixed(1)}%)`);
    console.log(`   IN_USE: ${inUseCount} (${(inUseCount/totalVehicles*100).toFixed(1)}%)`);
    console.log(`   MAINTENANCE: ${maintenanceCount} (${(maintenanceCount/totalVehicles*100).toFixed(1)}%) - Max allowed: ${maxMaintenance}`);
    
    const vehicles: { licensePlate: string; status: VehicleStatus }[] = [];
    
    // Create vehicles with proper distribution
    for (let i = 0; i < totalVehicles; i++) {
      let status: VehicleStatus;
      
      if (i < availableCount) {
        status = VehicleStatus.AVAILABLE;
      } else if (i < availableCount + inUseCount) {
        status = VehicleStatus.IN_USE;
      } else {
        status = VehicleStatus.MAINTENANCE;
      }
      
      vehicles.push({
        licensePlate: generateLicensePlate(i),
        status: status
      });
      
      // Log progress every 1000 vehicles
      if ((i + 1) % 1000 === 0) {
        console.log(`   Created ${i + 1}/${totalVehicles} vehicles...`);
      }
    }
    
    // Shuffle vehicles to randomize the order
    console.log('\n🔀 Shuffling vehicles...');
    for (let i = vehicles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [vehicles[i], vehicles[j]] = [vehicles[j], vehicles[i]];
    }
    
    // Insert all vehicles in batches
    console.log('💾 Inserting vehicles into database...');
    const batchSize = 100;
    for (let i = 0; i < vehicles.length; i += batchSize) {
      const batch = vehicles.slice(i, i + batchSize);
      await prisma.vehicle.createMany({
        data: batch
      });
      
      if ((i + batchSize) % 1000 === 0 || i + batchSize >= vehicles.length) {
        console.log(`   Inserted ${Math.min(i + batchSize, vehicles.length)}/${totalVehicles} vehicles...`);
      }
    }
    
    // Verify counts
    console.log('\n✅ Verifying database...');
    const counts = await prisma.vehicle.groupBy({
      by: ['status'],
      _count: true
    });
    
    console.log('\n📊 Final Database Counts:');
    counts.forEach(({ status, _count }) => {
      const percentage = (_count / totalVehicles * 100).toFixed(1);
      console.log(`   ${status}: ${_count} vehicles (${percentage}%)`);
    });
    
    const total = await prisma.vehicle.count();
    console.log(`   TOTAL: ${total} vehicles\n`);
    
    // Verify maintenance limit
    const maintenanceVehicles = counts.find(c => c.status === VehicleStatus.MAINTENANCE)?._count || 0;
    if (maintenanceVehicles <= maxMaintenance) {
      console.log(`✅ Maintenance limit respected: ${maintenanceVehicles}/${maxMaintenance} (${(maintenanceVehicles/totalVehicles*100).toFixed(1)}%)\n`);
    } else {
      console.log(`⚠️  Warning: Maintenance limit exceeded: ${maintenanceVehicles}/${maxMaintenance}\n`);
    }
    
    console.log('🎉 Successfully seeded 5000 vehicles!\n');
    console.log('💡 Tips:');
    console.log('   - Start your backend: npm run dev');
    console.log('   - Open frontend: http://localhost:5173');
    console.log('   - Go to "All Vehicles" to see virtualization in action!\n');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
};

// Run the seed function
seed5000Vehicles()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
