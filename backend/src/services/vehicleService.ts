import { Vehicle, CreateVehicleRequest, UpdateVehicleRequest, VehicleFilters } from '../types/vehicle.types';
import { VehicleModel } from '../models/vehicle.model';

export class VehicleService {
  async getAllVehicles(filters?: VehicleFilters): Promise<Vehicle[]> {
    try {
      return await VehicleModel.getAllVehicles(filters);
    } catch (error) {
      console.error('Error in VehicleService.getAllVehicles:', error);
      throw new Error('Failed to retrieve vehicles');
    }
  }

  async getVehicleById(id: string): Promise<Vehicle> {
    try {
      const vehicle = await VehicleModel.getVehicleById(id);
      if (!vehicle) {
        throw new Error('Vehicle not found');
      }
      return vehicle;
    } catch (error) {
      console.error('Error in VehicleService.getVehicleById:', error);
      if (error instanceof Error && error.message === 'Vehicle not found') {
        throw error;
      }
      throw new Error('Failed to retrieve vehicle');
    }
  }

  async createVehicle(vehicleData: CreateVehicleRequest): Promise<Vehicle> {
    try {
      return await VehicleModel.createVehicle(vehicleData);
    } catch (error) {
      console.error('Error in VehicleService.createVehicle:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to create vehicle');
    }
  }

  async updateVehicle(id: string, vehicleData: UpdateVehicleRequest): Promise<Vehicle> {
    try {
      return await VehicleModel.updateVehicle(id, vehicleData);
    } catch (error) {
      console.error('Error in VehicleService.updateVehicle:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to update vehicle');
    }
  }

  async deleteVehicle(id: string): Promise<void> {
    try {
      const deleted = await VehicleModel.deleteVehicle(id);
      if (!deleted) {
        throw new Error('Vehicle not found');
      }
    } catch (error) {
      console.error('Error in VehicleService.deleteVehicle:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to delete vehicle');
    }
  }

  async getMaintenanceStats(): Promise<{ currentCount: number; maxAllowed: number; totalVehicles: number }> {
    try {
      return await VehicleModel.getMaintenanceStats();
    } catch (error) {
      console.error('Error in VehicleService.getMaintenanceStats:', error);
      throw new Error('Failed to retrieve maintenance statistics');
    }
  }

  async createBulkVehicles(vehicles: any[]): Promise<void> {
    try {
      await VehicleModel.createBulkVehicles(vehicles);
    } catch (error) {
      console.error('Error in VehicleService.createBulkVehicles:', error);
      throw new Error('Failed to create bulk vehicles');
    }
  }
}
