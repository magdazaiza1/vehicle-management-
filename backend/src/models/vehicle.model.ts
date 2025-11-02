import { Vehicle, CreateVehicleRequest, UpdateVehicleRequest, VehicleFilters, VehicleStatus } from '../types/vehicle.types';
import { 
  validateCreateVehicle, 
  validateUpdateVehicle, 
  validateStatusTransition, 
  validateMaintenanceCapacity, 
  validateDeletion 
} from '../utils/validators';
import { prisma } from '../database/prisma';

export class VehicleModel {
  static async getAllVehicles(filters?: VehicleFilters): Promise<Vehicle[]> {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.search) {
      where.licensePlate = {
        contains: filters.search
      };
    }

    const vehicles = await prisma.vehicle.findMany({
      where,
      orderBy: {
        createdAt: 'desc'
      }
    });

    return vehicles.map(vehicle => ({
      id: vehicle.id,
      licensePlate: vehicle.licensePlate,
      status: vehicle.status as VehicleStatus,
      createdAt: vehicle.createdAt.toISOString()
    }));
  }

  static async getVehicleById(id: string): Promise<Vehicle | null> {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!vehicle) {
      return null;
    }

    return {
      id: vehicle.id,
      licensePlate: vehicle.licensePlate,
      status: vehicle.status as VehicleStatus,
      createdAt: vehicle.createdAt.toISOString()
    };
  }

  static async createVehicle(vehicleData: CreateVehicleRequest): Promise<Vehicle> {
    const validationErrors = validateCreateVehicle(vehicleData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`);
    }

    // Check for duplicate license plate
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { licensePlate: vehicleData.licensePlate }
    });

    if (existingVehicle) {
      throw new Error('Vehicle with this license plate already exists');
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        licensePlate: vehicleData.licensePlate,
        status: VehicleStatus.AVAILABLE
      }
    });

    return {
      id: vehicle.id,
      licensePlate: vehicle.licensePlate,
      status: vehicle.status as VehicleStatus,
      createdAt: vehicle.createdAt.toISOString()
    };
  }

  static async updateVehicle(id: string, vehicleData: UpdateVehicleRequest): Promise<Vehicle> {
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!existingVehicle) {
      throw new Error('Vehicle not found');
    }

    // Validate the update data
    const validationErrors = validateUpdateVehicle(vehicleData);
    if (validationErrors.length > 0) {
      throw new Error(`Validation failed: ${validationErrors.map(e => e.message).join(', ')}`);
    }

    // Check for duplicate license plate (excluding current vehicle)
    if (vehicleData.licensePlate && vehicleData.licensePlate !== existingVehicle.licensePlate) {
      const duplicateVehicle = await prisma.vehicle.findFirst({
        where: {
          licensePlate: vehicleData.licensePlate,
          id: { not: id }
        }
      });

      if (duplicateVehicle) {
        throw new Error('Vehicle with this license plate already exists');
      }
    }

    // Validate status transition if status is being changed
    if (vehicleData.status && vehicleData.status !== existingVehicle.status) {
      const statusValidation = validateStatusTransition(
        existingVehicle.status as VehicleStatus, 
        vehicleData.status
      );
      if (!statusValidation.isValid) {
        throw new Error(statusValidation.message);
      }

      // Validate maintenance capacity if changing to Maintenance
      const allVehicles = await prisma.vehicle.findMany();
      const vehicles = allVehicles.map(v => ({
        id: v.id,
        licensePlate: v.licensePlate,
        status: v.status as VehicleStatus,
        createdAt: v.createdAt.toISOString()
      }));

      const capacityValidation = validateMaintenanceCapacity(vehicles, vehicleData.status, id);
      if (!capacityValidation.isValid) {
        throw new Error(capacityValidation.message);
      }
    }

    const updateData: any = {};
    if (vehicleData.licensePlate) updateData.licensePlate = vehicleData.licensePlate;
    if (vehicleData.status) updateData.status = vehicleData.status;

    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: updateData
    });

    return {
      id: updatedVehicle.id,
      licensePlate: updatedVehicle.licensePlate,
      status: updatedVehicle.status as VehicleStatus,
      createdAt: updatedVehicle.createdAt.toISOString()
    };
  }

  static async deleteVehicle(id: string): Promise<boolean> {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!vehicle) {
      return false;
    }

    // Get all vehicles for validation
    const allVehicles = await prisma.vehicle.findMany();
    const vehicles = allVehicles.map(v => ({
      id: v.id,
      licensePlate: v.licensePlate,
      status: v.status as VehicleStatus,
      createdAt: v.createdAt.toISOString()
    }));

    // Validate deletion rules
    const vehicleForValidation = {
      id: vehicle.id,
      licensePlate: vehicle.licensePlate,
      status: vehicle.status as VehicleStatus,
      createdAt: vehicle.createdAt.toISOString()
    };

    const deletionValidation = validateDeletion(vehicleForValidation, vehicles);
    if (!deletionValidation.isValid) {
      throw new Error(deletionValidation.message);
    }

    await prisma.vehicle.delete({
      where: { id }
    });

    return true;
  }

  static async getMaintenanceStats(): Promise<{ currentCount: number; maxAllowed: number; totalVehicles: number }> {
    const totalVehicles = await prisma.vehicle.count();
    const currentCount = await prisma.vehicle.count({
      where: { status: VehicleStatus.MAINTENANCE }
    });
    // Calculate max allowed: maximum number where rounded percentage <= 5%
    // This means we find the largest N where round((N/total)*100) <= 5
    const maxAllowed = Math.floor(totalVehicles * 0.05);
    
    return { currentCount, maxAllowed, totalVehicles };
  }

  static async createBulkVehicles(vehicles: any[]): Promise<void> {
    await prisma.vehicle.createMany({
      data: vehicles as any
    });
  }
}