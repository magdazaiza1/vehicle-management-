import { VehicleModel } from '../models/vehicle.model';
import { VehicleStatus, CreateVehicleRequest, UpdateVehicleRequest } from '../types/vehicle.types';
import { prisma } from '../database/prisma';

// Mock Prisma
jest.mock('../database/prisma', () => ({
  prisma: {
    vehicle: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn()
    }
  }
}));

describe('VehicleModel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllVehicles', () => {
    it('should return all vehicles when no filters provided', async () => {
      const mockVehicles = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: new Date('2024-01-01')
        },
        {
          id: '2',
          licensePlate: 'DEF-456',
          status: VehicleStatus.IN_USE,
          createdAt: new Date('2024-01-02')
        }
      ];

      (prisma.vehicle.findMany as jest.Mock).mockResolvedValue(mockVehicles);

      const result = await VehicleModel.getAllVehicles();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      });
      expect(prisma.vehicle.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' }
      });
    });

    it('should filter by status when provided', async () => {
      const mockVehicles = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: new Date('2024-01-01')
        }
      ];

      (prisma.vehicle.findMany as jest.Mock).mockResolvedValue(mockVehicles);

      await VehicleModel.getAllVehicles({ status: VehicleStatus.AVAILABLE });

      expect(prisma.vehicle.findMany).toHaveBeenCalledWith({
        where: { status: VehicleStatus.AVAILABLE },
        orderBy: { createdAt: 'desc' }
      });
    });

    it('should filter by search term when provided', async () => {
      const mockVehicles = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: new Date('2024-01-01')
        }
      ];

      (prisma.vehicle.findMany as jest.Mock).mockResolvedValue(mockVehicles);

      await VehicleModel.getAllVehicles({ search: 'ABC' });

      expect(prisma.vehicle.findMany).toHaveBeenCalledWith({
        where: {
          licensePlate: {
            contains: 'ABC',
            mode: 'insensitive'
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    });
  });

  describe('getVehicleById', () => {
    it('should return vehicle when found', async () => {
      const mockVehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: new Date('2024-01-01')
      };

      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(mockVehicle);

      const result = await VehicleModel.getVehicleById('1');

      expect(result).toEqual({
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      });
      expect(prisma.vehicle.findUnique).toHaveBeenCalledWith({
        where: { id: '1' }
      });
    });

    it('should return null when vehicle not found', async () => {
      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await VehicleModel.getVehicleById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('createVehicle', () => {
    it('should create vehicle successfully', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'ABC-123'
      };

      const mockCreatedVehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: new Date('2024-01-01')
      };

      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.vehicle.create as jest.Mock).mockResolvedValue(mockCreatedVehicle);

      const result = await VehicleModel.createVehicle(vehicleData);

      expect(result).toEqual({
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      });
      expect(prisma.vehicle.create).toHaveBeenCalledWith({
        data: {
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE
        }
      });
    });

    it('should throw error when license plate already exists', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'ABC-123'
      };

      const existingVehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: new Date('2024-01-01')
      };

      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(existingVehicle);

      await expect(VehicleModel.createVehicle(vehicleData)).rejects.toThrow(
        'Vehicle with this license plate already exists'
      );
    });

    it('should throw error for invalid license plate format', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'INVALID'
      };

      await expect(VehicleModel.createVehicle(vehicleData)).rejects.toThrow(
        'Validation failed'
      );
    });
  });

  describe('updateVehicle', () => {
    it('should update vehicle successfully', async () => {
      const existingVehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: new Date('2024-01-01')
      };

      const updateData: UpdateVehicleRequest = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE
      };

      const mockUpdatedVehicle = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE,
        createdAt: new Date('2024-01-01')
      };

      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(existingVehicle);
      (prisma.vehicle.findFirst as jest.Mock).mockResolvedValue(null);
      (prisma.vehicle.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.vehicle.update as jest.Mock).mockResolvedValue(mockUpdatedVehicle);

      const result = await VehicleModel.updateVehicle('1', updateData);

      expect(result).toEqual({
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE,
        createdAt: '2024-01-01T00:00:00.000Z'
      });
    });

    it('should throw error when vehicle not found', async () => {
      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(null);

      const updateData: UpdateVehicleRequest = {
        id: '1',
        licensePlate: 'XYZ-789'
      };

      await expect(VehicleModel.updateVehicle('1', updateData)).rejects.toThrow(
        'Vehicle not found'
      );
    });
  });

  describe('deleteVehicle', () => {
    it('should delete vehicle successfully', async () => {
      const existingVehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: new Date('2024-01-01')
      };

      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(existingVehicle);
      (prisma.vehicle.delete as jest.Mock).mockResolvedValue({});

      const result = await VehicleModel.deleteVehicle('1');

      expect(result).toBe(true);
      expect(prisma.vehicle.delete).toHaveBeenCalledWith({
        where: { id: '1' }
      });
    });

    it('should return false when vehicle not found', async () => {
      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await VehicleModel.deleteVehicle('nonexistent');

      expect(result).toBe(false);
    });

    it('should throw error when trying to delete vehicle in use', async () => {
      const existingVehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.IN_USE,
        createdAt: new Date('2024-01-01')
      };

      (prisma.vehicle.findUnique as jest.Mock).mockResolvedValue(existingVehicle);

      await expect(VehicleModel.deleteVehicle('1')).rejects.toThrow(
        'Cannot delete vehicle with status InUse'
      );
    });
  });

  describe('getMaintenanceStats', () => {
    it('should return maintenance statistics', async () => {
      (prisma.vehicle.count as jest.Mock)
        .mockResolvedValueOnce(20) // total vehicles
        .mockResolvedValueOnce(2); // maintenance vehicles

      const result = await VehicleModel.getMaintenanceStats();

      expect(result).toEqual({
        currentCount: 2,
        maxAllowed: 1, // 5% of 20 = 1
        totalVehicles: 20
      });
    });
  });
});
