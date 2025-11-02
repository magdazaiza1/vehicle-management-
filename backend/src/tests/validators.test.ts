import {
  validateCreateVehicle,
  validateUpdateVehicle,
  isValidLicensePlate,
  validateStatusTransition,
  validateMaintenanceCapacity,
  validateDeletion,
  sanitizeInput
} from '../utils/validators';
import { VehicleStatus, Vehicle } from '../types/vehicle.types';

describe('Validators', () => {
  describe('validateCreateVehicle', () => {
    it('should pass validation for valid vehicle data', () => {
      const vehicleData = {
        licensePlate: 'ABC-123'
      };

      const errors = validateCreateVehicle(vehicleData);

      expect(errors).toHaveLength(0);
    });

    it('should fail validation for missing license plate', () => {
      const vehicleData = {
        licensePlate: ''
      };

      const errors = validateCreateVehicle(vehicleData);

      expect(errors).toHaveLength(1);
      expect(errors[0]).toEqual({
        field: 'licensePlate',
        message: 'License plate is required'
      });
    });

    it('should fail validation for invalid license plate format', () => {
      const vehicleData = {
        licensePlate: 'INVALID'
      };

      const errors = validateCreateVehicle(vehicleData);

      expect(errors).toHaveLength(1);
      expect(errors[0]).toEqual({
        field: 'licensePlate',
        message: 'License plate must be in format XX-XXX-XX'
      });
    });
  });

  describe('validateUpdateVehicle', () => {
    it('should pass validation for valid update data', () => {
      const vehicleData = {
        id: '1',
        licensePlate: 'XYZ-789',
        status: VehicleStatus.IN_USE
      };

      const errors = validateUpdateVehicle(vehicleData);

      expect(errors).toHaveLength(0);
    });

    it('should fail validation for invalid license plate format', () => {
      const vehicleData = {
        id: '1',
        licensePlate: 'INVALID'
      };

      const errors = validateUpdateVehicle(vehicleData);

      expect(errors).toHaveLength(1);
      expect(errors[0]).toEqual({
        field: 'licensePlate',
        message: 'License plate must be in format XX-XXX-XX'
      });
    });

    it('should fail validation for invalid status', () => {
      const vehicleData = {
        id: '1',
        status: 'INVALID_STATUS' as VehicleStatus
      };

      const errors = validateUpdateVehicle(vehicleData);

      expect(errors).toHaveLength(1);
      expect(errors[0]).toEqual({
        field: 'status',
        message: 'Invalid status'
      });
    });

    it('should pass validation for empty update data', () => {
      const vehicleData = {
        id: '1'
      };

      const errors = validateUpdateVehicle(vehicleData);

      expect(errors).toHaveLength(0);
    });
  });

  describe('isValidLicensePlate', () => {
    it('should return true for valid license plates', () => {
      expect(isValidLicensePlate('ABC-123')).toBe(true);
      expect(isValidLicensePlate('XY-789')).toBe(true);
      expect(isValidLicensePlate('12-345')).toBe(true);
      expect(isValidLicensePlate('AB-123')).toBe(true);
    });

    it('should return false for invalid license plates', () => {
      expect(isValidLicensePlate('INVALID')).toBe(false);
      expect(isValidLicensePlate('ABC123')).toBe(false);
      expect(isValidLicensePlate('ABC-12')).toBe(false);
      expect(isValidLicensePlate('AB-1234')).toBe(false);
      expect(isValidLicensePlate('')).toBe(false);
      expect(isValidLicensePlate('ABC-12-3')).toBe(false);
    });
  });

  describe('validateStatusTransition', () => {
    it('should allow valid transitions', () => {
      expect(validateStatusTransition(VehicleStatus.AVAILABLE, VehicleStatus.IN_USE).isValid).toBe(true);
      expect(validateStatusTransition(VehicleStatus.AVAILABLE, VehicleStatus.MAINTENANCE).isValid).toBe(true);
      expect(validateStatusTransition(VehicleStatus.IN_USE, VehicleStatus.AVAILABLE).isValid).toBe(true);
      expect(validateStatusTransition(VehicleStatus.IN_USE, VehicleStatus.MAINTENANCE).isValid).toBe(true);
      expect(validateStatusTransition(VehicleStatus.MAINTENANCE, VehicleStatus.AVAILABLE).isValid).toBe(true);
    });

    it('should allow same status', () => {
      expect(validateStatusTransition(VehicleStatus.AVAILABLE, VehicleStatus.AVAILABLE).isValid).toBe(true);
    });

    it('should reject invalid transitions', () => {
      const result = validateStatusTransition(VehicleStatus.MAINTENANCE, VehicleStatus.IN_USE);
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Cannot change status from Maintenance to InUse');
    });
  });

  describe('validateMaintenanceCapacity', () => {
    const mockVehicles: Vehicle[] = [
      { id: '1', licensePlate: 'ABC-123', status: VehicleStatus.AVAILABLE, createdAt: '2024-01-01T00:00:00.000Z' },
      { id: '2', licensePlate: 'DEF-456', status: VehicleStatus.IN_USE, createdAt: '2024-01-02T00:00:00.000Z' },
      { id: '3', licensePlate: 'GHI-789', status: VehicleStatus.MAINTENANCE, createdAt: '2024-01-03T00:00:00.000Z' },
      { id: '4', licensePlate: 'JKL-012', status: VehicleStatus.MAINTENANCE, createdAt: '2024-01-04T00:00:00.000Z' }
    ];

    it('should allow maintenance when under capacity', () => {
      const result = validateMaintenanceCapacity(mockVehicles, VehicleStatus.MAINTENANCE);
      
      expect(result.isValid).toBe(true);
      expect(result.currentCount).toBe(2);
      expect(result.maxAllowed).toBe(0); // 5% of 4 = 0.2, floor = 0
    });

    it('should allow non-maintenance status changes', () => {
      const result = validateMaintenanceCapacity(mockVehicles, VehicleStatus.AVAILABLE);
      
      expect(result.isValid).toBe(true);
      expect(result.currentCount).toBe(0);
      expect(result.maxAllowed).toBe(0);
    });

    it('should reject maintenance when at capacity', () => {
      // Create a larger fleet where 2 maintenance vehicles would exceed 5%
      const largeFleet: Vehicle[] = Array.from({ length: 20 }, (_, i) => ({
        id: `${i}`,
        licensePlate: `ABC-${i.toString().padStart(3, '0')}`,
        status: i < 2 ? VehicleStatus.MAINTENANCE : VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      }));

      const result = validateMaintenanceCapacity(largeFleet, VehicleStatus.MAINTENANCE);
      
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Maintenance capacity limit reached');
    });
  });

  describe('validateDeletion', () => {
    it('should allow deletion of available vehicle', () => {
      const vehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      const result = validateDeletion(vehicle);

      expect(result.isValid).toBe(true);
    });

    it('should reject deletion of vehicle in use', () => {
      const vehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.IN_USE,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      const result = validateDeletion(vehicle);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Cannot delete vehicle with status InUse');
    });

    it('should reject deletion of vehicle in maintenance', () => {
      const vehicle: Vehicle = {
        id: '1',
        licensePlate: 'ABC-123',
        status: VehicleStatus.MAINTENANCE,
        createdAt: '2024-01-01T00:00:00.000Z'
      };

      const result = validateDeletion(vehicle);

      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Cannot delete vehicle with status Maintenance');
    });
  });

  describe('sanitizeInput', () => {
    it('should trim whitespace and remove angle brackets', () => {
      expect(sanitizeInput('  test  ')).toBe('test');
      expect(sanitizeInput('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script');
      expect(sanitizeInput('normal text')).toBe('normal text');
      expect(sanitizeInput('  <b>bold</b>  ')).toBe('b>bold/b>');
    });
  });
});
