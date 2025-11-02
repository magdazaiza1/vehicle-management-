import { VehicleService } from '../services/vehicleService';
import { VehicleModel } from '../models/vehicle.model';
import { VehicleStatus, Vehicle, CreateVehicleRequest, UpdateVehicleRequest, VehicleFilters } from '../types/vehicle.types';

// Mock VehicleModel
jest.mock('../models/vehicle.model');

describe('VehicleService', () => {
  let vehicleService: VehicleService;

  beforeEach(() => {
    vehicleService = new VehicleService();
    jest.clearAllMocks();
  });

  describe('getAllVehicles', () => {
    it('should return vehicles from model', async () => {
      const mockVehicles: Vehicle[] = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: '2024-01-01T00:00:00.000Z'
        },
        {
          id: '2',
          licensePlate: 'DEF-456',
          status: VehicleStatus.IN_USE,
          createdAt: '2024-01-02T00:00:00.000Z'
        }
      ];

      (VehicleModel.getAllVehicles as jest.Mock).mockResolvedValue(mockVehicles);

      const result = await vehicleService.getAllVehicles();

      expect(result).toEqual(mockVehicles);
      expect(VehicleModel.getAllVehicles).toHaveBeenCalledWith(undefined);
    });

    it('should pass filters to model', async () => {
      const filters: VehicleFilters = {
        status: VehicleStatus.AVAILABLE,
        search: 'ABC'
      };

      const mockVehicles: Vehicle[] = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: '2024-01-01T00:00:00.000Z'
        }
      ];

      (VehicleModel.getAllVehicles as jest.Mock).mockResolvedValue(mockVehicles);

      const result = await vehicleService.getAllVehicles(filters);

      expect(result).toEqual(mockVehicles);
      expect(VehicleModel.getAllVehicles).toHaveBeenCalledWith(filters);
    });

    it('should handle errors and throw generic error', async () => {
      const error = new Error('Database error');
      (VehicleModel.getAllVehicles as jest.Mock).mockRejectedValue(error);

      await expect(vehicleService.getAllVehicles()).rejects.toThrow(
        'Failed to retrieve vehicles'
      );
    });
  });

  describe('getVehicleById', () => {
    it('should return vehicle when found', async () => {
      const mockVehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      (VehicleModel.getVehicleById as jest.Mock).mockResolvedValue(mockVehicle);

      const result = await vehicleService.getVehicleById('1');

      expect(result).toEqual(mockVehicle);
      expect(VehicleModel.getVehicleById).toHaveBeenCalledWith('1');
    });

    it('should throw error when vehicle not found', async () => {
      (VehicleModel.getVehicleById as jest.Mock).mockResolvedValue(null);

      await expect(vehicleService.getVehicleById('nonexistent')).rejects.toThrow(
        'Vehicle not found'
      );
    });

    it('should handle errors and throw generic error', async () => {
      const error = new Error('Database error');
      (VehicleModel.getVehicleById as jest.Mock).mockRejectedValue(error);

      await expect(vehicleService.getVehicleById('1')).rejects.toThrow(
        'Failed to retrieve vehicle'
      );
    });
  });

  describe('createVehicle', () => {
    it('should create vehicle successfully', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'ABC-123'
      };

      const mockCreatedVehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      (VehicleModel.createVehicle as jest.Mock).mockResolvedValue(mockCreatedVehicle);

      const result = await vehicleService.createVehicle(vehicleData);

      expect(result).toEqual(mockCreatedVehicle);
      expect(VehicleModel.createVehicle).toHaveBeenCalledWith(vehicleData);
    });

    it('should re-throw validation errors', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'INVALID'
      };

      const validationError = new Error('Validation failed: License plate must be in format XX-XXX-XX');
      (VehicleModel.createVehicle as jest.Mock).mockRejectedValue(validationError);

      await expect(vehicleService.createVehicle(vehicleData)).rejects.toThrow(
        'Validation failed: License plate must be in format XX-XXX-XX'
      );
    });

    it('should handle errors and throw generic error', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'ABC-123'
      };

      const error = new Error('Database error');
      (VehicleModel.createVehicle as jest.Mock).mockRejectedValue(error);

      await expect(vehicleService.createVehicle(vehicleData)).rejects.toThrow(
        'Failed to create vehicle'
      );
    });
  });

  describe('updateVehicle', () => {
    it('should update vehicle successfully', async () => {
      const updateData: UpdateVehicleRequest = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE
      };

      const mockUpdatedVehicle: Vehicle = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      (VehicleModel.updateVehicle as jest.Mock).mockResolvedValue(mockUpdatedVehicle);

      const result = await vehicleService.updateVehicle('1', updateData);

      expect(result).toEqual(mockUpdatedVehicle);
      expect(VehicleModel.updateVehicle).toHaveBeenCalledWith('1', updateData);
    });

    it('should re-throw validation errors', async () => {
      const updateData: UpdateVehicleRequest = {
        id: '1',
        licensePlate: 'INVALID'
      };

      const validationError = new Error('Validation failed: License plate must be in format XX-XXX-XX');
      (VehicleModel.updateVehicle as jest.Mock).mockRejectedValue(validationError);

      await expect(vehicleService.updateVehicle('1', updateData)).rejects.toThrow(
        'Validation failed: License plate must be in format XX-XXX-XX'
      );
    });

    it('should handle errors and throw generic error', async () => {
      const updateData: UpdateVehicleRequest = {
        id: '1',
        licensePlate: 'XYZ-789'
      };

      const error = new Error('Database error');
      (VehicleModel.updateVehicle as jest.Mock).mockRejectedValue(error);

      await expect(vehicleService.updateVehicle('1', updateData)).rejects.toThrow(
        'Failed to update vehicle'
      );
    });
  });

  describe('deleteVehicle', () => {
    it('should delete vehicle successfully', async () => {
      (VehicleModel.deleteVehicle as jest.Mock).mockResolvedValue(true);

      await vehicleService.deleteVehicle('1');

      expect(VehicleModel.deleteVehicle).toHaveBeenCalledWith('1');
    });

    it('should throw error when vehicle not found', async () => {
      const notFoundError = new Error('Vehicle not found');
      (VehicleModel.deleteVehicle as jest.Mock).mockRejectedValue(notFoundError);

      await expect(vehicleService.deleteVehicle('nonexistent')).rejects.toThrow(
        'Vehicle not found'
      );
    });

    it('should re-throw deletion validation errors', async () => {
      const deletionError = new Error('Cannot delete vehicle with status InUse');
      (VehicleModel.deleteVehicle as jest.Mock).mockRejectedValue(deletionError);

      await expect(vehicleService.deleteVehicle('1')).rejects.toThrow(
        'Cannot delete vehicle with status InUse'
      );
    });

    it('should handle errors and throw generic error', async () => {
      const error = new Error('Database error');
      (VehicleModel.deleteVehicle as jest.Mock).mockRejectedValue(error);

      await expect(vehicleService.deleteVehicle('1')).rejects.toThrow(
        'Failed to delete vehicle'
      );
    });
  });

  describe('getMaintenanceStats', () => {
    it('should return maintenance statistics', async () => {
      const mockStats = {
        currentCount: 2,
        maxAllowed: 1,
        totalVehicles: 20
      };

      (VehicleModel.getMaintenanceStats as jest.Mock).mockReturnValue(mockStats);

      const result = vehicleService.getMaintenanceStats();

      expect(result).toEqual(mockStats);
      expect(VehicleModel.getMaintenanceStats).toHaveBeenCalled();
    });

    it('should handle errors and throw generic error', async () => {
      const error = new Error('Database error');
      (VehicleModel.getMaintenanceStats as jest.Mock).mockImplementation(() => {
        throw error;
      });

      expect(() => vehicleService.getMaintenanceStats()).toThrow(
        'Failed to retrieve maintenance statistics'
      );
    });
  });
});
