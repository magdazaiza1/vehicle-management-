import { VehicleController } from '../controllers/vehicleController';
import { VehicleService } from '../services/vehicleService';
import { VehicleStatus, Vehicle, CreateVehicleRequest, UpdateVehicleRequest } from '../types/vehicle.types';
import { Request, Response } from 'express';

// Mock VehicleService
jest.mock('../services/vehicleService');

describe('VehicleController', () => {
  let vehicleController: VehicleController;
  let mockVehicleService: jest.Mocked<VehicleService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    vehicleController = new VehicleController();
    mockVehicleService = new VehicleService() as jest.Mocked<VehicleService>;
    (vehicleController as any).vehicleService = mockVehicleService;

    mockRequest = {};
    mockResponse = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis()
    };
  });

  describe('getAllVehicles', () => {
    it('should return vehicles successfully', async () => {
      const mockVehicles: Vehicle[] = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: '2024-01-01T00:00:00.000Z'
        }
      ];

      mockVehicleService.getAllVehicles.mockResolvedValue(mockVehicles);

      await vehicleController.getAllVehicles(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockVehicles
      });
    });

    it('should handle status filter', async () => {
      mockRequest = {
        query: { status: VehicleStatus.AVAILABLE }
      };

      const mockVehicles: Vehicle[] = [];
      mockVehicleService.getAllVehicles.mockResolvedValue(mockVehicles);

      await vehicleController.getAllVehicles(mockRequest as Request, mockResponse as Response);

      expect(mockVehicleService.getAllVehicles).toHaveBeenCalledWith({
        status: VehicleStatus.AVAILABLE
      });
    });

    it('should handle search filter', async () => {
      mockRequest = {
        query: { search: 'ABC' }
      };

      const mockVehicles: Vehicle[] = [];
      mockVehicleService.getAllVehicles.mockResolvedValue(mockVehicles);

      await vehicleController.getAllVehicles(mockRequest as Request, mockResponse as Response);

      expect(mockVehicleService.getAllVehicles).toHaveBeenCalledWith({
        search: 'ABC'
      });
    });

    it('should handle errors', async () => {
      const error = new Error('Service error');
      mockVehicleService.getAllVehicles.mockRejectedValue(error);

      await vehicleController.getAllVehicles(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Service error'
        }
      });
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

      mockRequest = { params: { id: '1' } };
      mockVehicleService.getVehicleById.mockResolvedValue(mockVehicle);

      await vehicleController.getVehicleById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockVehicle
      });
    });

    it('should return 400 when id is missing', async () => {
      mockRequest = { params: {} };

      await vehicleController.getVehicleById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle ID is required'
        }
      });
    });

    it('should return 404 when vehicle not found', async () => {
      mockRequest = { params: { id: 'nonexistent' } };
      const notFoundError = new Error('Vehicle not found');
      mockVehicleService.getVehicleById.mockRejectedValue(notFoundError);

      await vehicleController.getVehicleById(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle not found'
        }
      });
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

      mockRequest = { body: vehicleData };
      mockVehicleService.createVehicle.mockResolvedValue(mockCreatedVehicle);

      await vehicleController.createVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedVehicle
      });
    });

    it('should return 400 when body is missing', async () => {
      mockRequest = {};

      await vehicleController.createVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle data is required'
        }
      });
    });

    it('should return 400 for validation errors', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'INVALID'
      };

      mockRequest = { body: vehicleData };
      const validationError = new Error('Validation failed: License plate must be in format XX-XXX-XX');
      mockVehicleService.createVehicle.mockRejectedValue(validationError);

      await vehicleController.createVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Validation failed: License plate must be in format XX-XXX-XX'
        }
      });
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

      mockRequest = { params: { id: '1' }, body: updateData };
      mockVehicleService.updateVehicle.mockResolvedValue(mockUpdatedVehicle);

      await vehicleController.updateVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedVehicle
      });
    });

    it('should return 400 when id is missing', async () => {
      mockRequest = { params: {}, body: {} };

      await vehicleController.updateVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle ID is required'
        }
      });
    });

    it('should return 400 when body is missing', async () => {
      mockRequest = { params: { id: '1' } };

      await vehicleController.updateVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle data is required'
        }
      });
    });

    it('should return 404 when vehicle not found', async () => {
      mockRequest = { params: { id: 'nonexistent' }, body: {} };
      const notFoundError = new Error('Vehicle not found');
      mockVehicleService.updateVehicle.mockRejectedValue(notFoundError);

      await vehicleController.updateVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle not found'
        }
      });
    });
  });

  describe('deleteVehicle', () => {
    it('should delete vehicle successfully', async () => {
      mockRequest = { params: { id: '1' } };
      mockVehicleService.deleteVehicle.mockResolvedValue();

      await vehicleController.deleteVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        message: 'Vehicle deleted successfully'
      });
    });

    it('should return 400 when id is missing', async () => {
      mockRequest = { params: {} };

      await vehicleController.deleteVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle ID is required'
        }
      });
    });

    it('should return 404 when vehicle not found', async () => {
      mockRequest = { params: { id: 'nonexistent' } };
      const notFoundError = new Error('Vehicle not found');
      mockVehicleService.deleteVehicle.mockRejectedValue(notFoundError);

      await vehicleController.deleteVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Vehicle not found'
        }
      });
    });

    it('should return 400 for deletion validation errors', async () => {
      mockRequest = { params: { id: '1' } };
      const deletionError = new Error('Cannot delete vehicle with status InUse');
      mockVehicleService.deleteVehicle.mockRejectedValue(deletionError);

      await vehicleController.deleteVehicle(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Cannot delete vehicle with status InUse'
        }
      });
    });
  });

  describe('getMaintenanceStats', () => {
    it('should return maintenance statistics', async () => {
      const mockStats = {
        currentCount: 2,
        maxAllowed: 1,
        totalVehicles: 20
      };

      mockVehicleService.getMaintenanceStats.mockResolvedValue(mockStats);

      await vehicleController.getMaintenanceStats(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.json).toHaveBeenCalledWith({
        success: true,
        data: mockStats
      });
    });

    it('should handle errors', async () => {
      const error = new Error('Service error');
      mockVehicleService.getMaintenanceStats.mockRejectedValue(error);

      await vehicleController.getMaintenanceStats(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        success: false,
        error: {
          message: 'Service error'
        }
      });
    });
  });
});
