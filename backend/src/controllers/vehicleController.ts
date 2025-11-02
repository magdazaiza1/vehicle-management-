import { Request, Response } from 'express';
import { VehicleService } from '../services/vehicleService';
import { VehicleFilters, VehicleStatus } from '../types/vehicle.types';

export class VehicleController {
  private vehicleService: VehicleService;

  constructor() {
    this.vehicleService = new VehicleService();
  }

  getAllVehicles = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: VehicleFilters = {};

      if (req.query.status) {
        filters.status = req.query.status as VehicleStatus;
      }
      if (req.query.search) {
        filters.search = req.query.search as string;
      }

      const vehicles = await this.vehicleService.getAllVehicles(filters);

      res.json({
        success: true,
        data: vehicles
      });
    } catch (error) {
      console.error('Error in getAllVehicles:', error);
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error'
        }
      });
    }
  };

  getVehicleById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      
      if (!id) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Vehicle ID is required'
          }
        });
        return;
      }

      const vehicle = await this.vehicleService.getVehicleById(id);
      
      res.json({
        success: true,
        data: vehicle
      });
    } catch (error) {
      console.error('Error in getVehicleById:', error);
      
      if (error instanceof Error && error.message === 'Vehicle not found') {
        res.status(404).json({
          success: false,
          error: {
            message: 'Vehicle not found'
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error'
        }
      });
    }
  };

  createVehicle = async (req: Request, res: Response): Promise<void> => {
    try {
      const vehicleData = req.body;
      
      if (!vehicleData) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Vehicle data is required'
          }
        });
        return;
      }

      const vehicle = await this.vehicleService.createVehicle(vehicleData);
      
      res.status(201).json({
        success: true,
        data: vehicle
      });
    } catch (error) {
      console.error('Error in createVehicle:', error);
      
      if (error instanceof Error && (
        error.message.includes('Validation failed') ||
        error.message.includes('already exists')
      )) {
        res.status(400).json({
          success: false,
          error: {
            message: error.message
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error'
        }
      });
    }
  };

  updateVehicle = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const vehicleData = req.body;
      
      if (!id) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Vehicle ID is required'
          }
        });
        return;
      }

      if (!vehicleData) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Vehicle data is required'
          }
        });
        return;
      }

      const vehicle = await this.vehicleService.updateVehicle(id, vehicleData);
      
      res.json({
        success: true,
        data: vehicle
      });
    } catch (error) {
      console.error('Error in updateVehicle:', error);
      
      if (error instanceof Error && error.message === 'Vehicle not found') {
        res.status(404).json({
          success: false,
          error: {
            message: 'Vehicle not found'
          }
        });
        return;
      }

      if (error instanceof Error && (
        error.message.includes('Validation failed') ||
        error.message.includes('already exists') ||
        error.message.includes('Invalid status transition') ||
        error.message.includes('Maintenance capacity limit')
      )) {
        res.status(400).json({
          success: false,
          error: {
            message: error.message
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error'
        }
      });
    }
  };

  deleteVehicle = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      
      if (!id) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Vehicle ID is required'
          }
        });
        return;
      }

      await this.vehicleService.deleteVehicle(id);
      
      res.json({
        success: true,
        message: 'Vehicle deleted successfully'
      });
    } catch (error) {
      console.error('Error in deleteVehicle:', error);
      
      if (error instanceof Error && error.message === 'Vehicle not found') {
        res.status(404).json({
          success: false,
          error: {
            message: 'Vehicle not found'
          }
        });
        return;
      }

      if (error instanceof Error && error.message.includes('Cannot delete vehicle')) {
        res.status(400).json({
          success: false,
          error: {
            message: error.message
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error'
        }
      });
    }
  };

  getMaintenanceStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await this.vehicleService.getMaintenanceStats();
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error in getMaintenanceStats:', error);
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Internal server error'
        }
      });
    }
  };

  createBulkVehicles = async (req: Request, res: Response): Promise<void> => {
    try {
      const { count = 1000 } = req.body;
      
      if (count > 10000) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Maximum 10,000 vehicles can be created at once'
          }
        });
        return;
      }

      console.log(`🚗 Creating ${count} vehicles...`);
      
      const vehicles: any[] = [];
      const existingPlates = new Set<string>();
      
      // Generate unique license plates
      const generateLicensePlate = (): string => {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        
        const letter1 = letters[Math.floor(Math.random() * letters.length)];
        const letter2 = letters[Math.floor(Math.random() * letters.length)];
        const letter3 = letters[Math.floor(Math.random() * letters.length)];
        const num1 = numbers[Math.floor(Math.random() * numbers.length)];
        const num2 = numbers[Math.floor(Math.random() * numbers.length)];
        const num3 = numbers[Math.floor(Math.random() * numbers.length)];
        
        return `${letter1}${letter2}${letter3}-${num1}${num2}${num3}`;
      };

      const generateStatus = (currentMaintenanceCount: number, totalVehicles: number): VehicleStatus => {
        // Calculate max allowed maintenance (5% of total, minimum 1)
        const maxAllowed = Math.max(1, Math.ceil(totalVehicles * 0.05));
        
        // If we're at the maintenance limit, only allow Available or InUse
        if (currentMaintenanceCount >= maxAllowed) {
          const statuses = [VehicleStatus.AVAILABLE, VehicleStatus.IN_USE];
          return statuses[Math.floor(Math.random() * statuses.length)];
        }
        
        // Otherwise, allow all statuses but with realistic distribution
        // 70% Available, 25% InUse, 5% Maintenance
        const rand = Math.random();
        if (rand < 0.7) return VehicleStatus.AVAILABLE;
        if (rand < 0.95) return VehicleStatus.IN_USE;
        return VehicleStatus.MAINTENANCE;
      };
      
      // Generate vehicles
      let maintenanceCount = 0;
      for (let i = 0; i < count; i++) {
        let licensePlate;
        do {
          licensePlate = generateLicensePlate();
        } while (existingPlates.has(licensePlate));
        
        existingPlates.add(licensePlate);
        
        const status = generateStatus(maintenanceCount, count);
        if (status === VehicleStatus.MAINTENANCE) {
          maintenanceCount++;
        }
        
        vehicles.push({
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          id: require('crypto').randomUUID(),
          licensePlate,
          status,
          createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
        });
      }
      
      // Insert in batches for better performance
      const batchSize = 100;
      let insertedCount = 0;
      
      for (let i = 0; i < vehicles.length; i += batchSize) {
        const batch = vehicles.slice(i, i + batchSize);
        await this.vehicleService.createBulkVehicles(batch);
        insertedCount += batch.length;
        
        if (i % 1000 === 0) {
          console.log(`Inserted ${insertedCount}/${count} vehicles...`);
        }
      }
      
      console.log(`✅ Successfully created ${insertedCount} vehicles!`);
      
      res.status(201).json({
        success: true,
        message: `Successfully created ${insertedCount} vehicles`,
        count: insertedCount
      });
      
    } catch (error) {
      console.error('Error in createBulkVehicles:', error);
      res.status(500).json({
        success: false,
        error: {
          message: error instanceof Error ? error.message : 'Failed to create bulk vehicles'
        }
      });
    }
  };
}
