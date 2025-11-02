import { vehicleService } from '../vehicleService';
import { VehicleStatus, Vehicle, CreateVehicleRequest, UpdateVehicleRequest, VehicleFilters } from '@vehicle-management/shared';

// Mock fetch
global.fetch = vi.fn();

const mockFetch = vi.mocked(fetch);

describe('VehicleService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAllVehicles', () => {
    it('should fetch all vehicles successfully', async () => {
      const mockVehicles: Vehicle[] = [
        {
          id: '1',
          licensePlate: 'ABC-123',
          status: VehicleStatus.AVAILABLE,
          createdAt: '2024-01-01T00:00:00.000Z',
        },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockVehicles,
        }),
      } as Response);

      const result = await vehicleService.getAllVehicles();

      expect(result).toEqual(mockVehicles);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );
    });

    it('should fetch vehicles with filters', async () => {
      const filters: VehicleFilters = {
        status: VehicleStatus.AVAILABLE,
        search: 'ABC',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: [],
        }),
      } as Response);

      await vehicleService.getAllVehicles(filters);

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles?status=Available&search=ABC',
        expect.any(Object)
      );
    });

    it('should throw error when request fails', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: {
            message: 'Server error',
          },
        }),
      } as Response);

      await expect(vehicleService.getAllVehicles()).rejects.toThrow('Server error');
    });
  });

  describe('getVehicleById', () => {
    it('should fetch vehicle by id successfully', async () => {
      const mockVehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockVehicle,
        }),
      } as Response);

      const result = await vehicleService.getVehicleById('1');

      expect(result).toEqual(mockVehicle);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles/1',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );
    });
  });

  describe('createVehicle', () => {
    it('should create vehicle successfully', async () => {
      const vehicleData: CreateVehicleRequest = {
        licensePlate: 'ABC-123',
      };

      const mockCreatedVehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockCreatedVehicle,
        }),
      } as Response);

      const result = await vehicleService.createVehicle(vehicleData);

      expect(result).toEqual(mockCreatedVehicle);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(vehicleData),
        })
      );
    });
  });

  describe('updateVehicle', () => {
    it('should update vehicle successfully', async () => {
      const updateData: UpdateVehicleRequest = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE,
      };

      const mockUpdatedVehicle: Vehicle = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE,
        createdAt: '2024-01-01T00:00:00.000Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockUpdatedVehicle,
        }),
      } as Response);

      const result = await vehicleService.updateVehicle('1', updateData);

      expect(result).toEqual(mockUpdatedVehicle);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles/1',
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify(updateData),
        })
      );
    });
  });

  describe('deleteVehicle', () => {
    it('should delete vehicle successfully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
        }),
      } as Response);

      await vehicleService.deleteVehicle('1');

      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles/1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  describe('getMaintenanceStats', () => {
    it('should fetch maintenance stats successfully', async () => {
      const mockStats = {
        currentCount: 2,
        maxAllowed: 1,
        totalVehicles: 20,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockStats,
        }),
      } as Response);

      const result = await vehicleService.getMaintenanceStats();

      expect(result).toEqual(mockStats);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:5000/api/vehicles/stats',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json',
          },
        })
      );
    });
  });

  describe('error handling', () => {
    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(vehicleService.getAllVehicles()).rejects.toThrow('Network error');
    });

    it('should handle unexpected errors', async () => {
      mockFetch.mockRejectedValueOnce('Unexpected error');

      await expect(vehicleService.getAllVehicles()).rejects.toThrow('An unexpected error occurred');
    });
  });
});
