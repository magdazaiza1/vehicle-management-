import {
  validateCreateVehicle,
  validateUpdateVehicle,
  validateStatusTransition,
  validateMaintenanceCapacity,
  validateDeletion,
  isValidLicensePlate,
} from '@vehicle-management/shared/utils/validators';
import { VehicleStatus, Vehicle } from '@vehicle-management/shared';

describe('Validator Tests', () => {
  describe('isValidLicensePlate', () => {
    it('should validate correct license plate formats', () => {
      expect(isValidLicensePlate('AB-123-CD')).toBe(true);
      expect(isValidLicensePlate('12-345-67')).toBe(true);
      expect(isValidLicensePlate('XY-999-ZZ')).toBe(true);
    });

    it('should reject invalid license plate formats', () => {
      expect(isValidLicensePlate('invalid')).toBe(false);
      expect(isValidLicensePlate('AB-12-CD')).toBe(false); // Too short
      expect(isValidLicensePlate('AB-1234-CD')).toBe(false); // Too long
      expect(isValidLicensePlate('AB_123_CD')).toBe(false); // Wrong separator
      expect(isValidLicensePlate('')).toBe(false);
    });
  });

  describe('validateCreateVehicle', () => {
    it('should validate correct vehicle data', () => {
      const vehicle = { licensePlate: 'AB-123-CD' };
      const errors = validateCreateVehicle(vehicle);
      expect(errors).toHaveLength(0);
    });

    it('should return errors for missing license plate', () => {
      const vehicle = { licensePlate: '' };
      const errors = validateCreateVehicle(vehicle);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('licensePlate');
      expect(errors[0].message).toBe('License plate is required');
    });

    it('should return errors for invalid license plate format', () => {
      const vehicle = { licensePlate: 'invalid' };
      const errors = validateCreateVehicle(vehicle);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('licensePlate');
      expect(errors[0].message).toBe('License plate must be in format XX-XXX-XX');
    });
  });

  describe('validateUpdateVehicle', () => {
    it('should validate correct update data', () => {
      const vehicle = { 
        id: 'test-id',
        licensePlate: 'AB-123-CD',
        status: VehicleStatus.AVAILABLE 
      };
      const errors = validateUpdateVehicle(vehicle);
      expect(errors).toHaveLength(0);
    });

    it('should return errors for invalid status', () => {
      const vehicle = { 
        id: 'test-id',
        status: 'INVALID_STATUS' as VehicleStatus
      };
      const errors = validateUpdateVehicle(vehicle);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('status');
      expect(errors[0].message).toBe('Invalid status');
    });

    it('should return errors for invalid license plate format', () => {
      const vehicle = { 
        id: 'test-id',
        licensePlate: 'invalid'
      };
      const errors = validateUpdateVehicle(vehicle);
      expect(errors).toHaveLength(1);
      expect(errors[0].field).toBe('licensePlate');
      expect(errors[0].message).toBe('License plate must be in format XX-XXX-XX');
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

    it('should reject invalid transitions', () => {
      expect(validateStatusTransition(VehicleStatus.MAINTENANCE, VehicleStatus.IN_USE).isValid).toBe(false);
      expect(validateStatusTransition(VehicleStatus.IN_USE, VehicleStatus.IN_USE).isValid).toBe(true); // Same status is valid
    });

    it('should provide correct error messages', () => {
      const result = validateStatusTransition(VehicleStatus.MAINTENANCE, VehicleStatus.IN_USE);
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Cannot change status from Maintenance to InUse');
    });
  });

  describe('validateMaintenanceCapacity', () => {
    it('should allow maintenance when under capacity', () => {
      const vehicles: Vehicle[] = [
        { id: '1', licensePlate: 'AB-123-CD', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '2', licensePlate: 'EF-456-GH', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '3', licensePlate: 'IJ-789-KL', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '4', licensePlate: 'MN-012-OP', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '5', licensePlate: 'QR-345-ST', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
      ];

      const result = validateMaintenanceCapacity(vehicles, VehicleStatus.MAINTENANCE);
      expect(result.isValid).toBe(true);
      expect(result.maxAllowed).toBe(0); // 5% of 5 = 0
    });

    it('should reject maintenance when at capacity', () => {
      const vehicles: Vehicle[] = [
        { id: '1', licensePlate: 'AB-123-CD', status: VehicleStatus.MAINTENANCE, createdAt: '2023-01-01' },
        { id: '2', licensePlate: 'EF-456-GH', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '3', licensePlate: 'IJ-789-KL', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '4', licensePlate: 'MN-012-OP', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
        { id: '5', licensePlate: 'QR-345-ST', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
      ];

      const result = validateMaintenanceCapacity(vehicles, VehicleStatus.MAINTENANCE);
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Maintenance capacity limit reached');
    });

    it('should allow non-maintenance status changes', () => {
      const vehicles: Vehicle[] = [
        { id: '1', licensePlate: 'AB-123-CD', status: VehicleStatus.AVAILABLE, createdAt: '2023-01-01' },
      ];

      const result = validateMaintenanceCapacity(vehicles, VehicleStatus.IN_USE);
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateDeletion', () => {
    it('should allow deletion of available vehicles', () => {
      const vehicle: Vehicle = {
        id: '1',
        licensePlate: 'AB-123-CD',
        status: VehicleStatus.AVAILABLE,
        createdAt: '2023-01-01',
      };

      const result = validateDeletion(vehicle);
      expect(result.isValid).toBe(true);
    });

    it('should reject deletion of vehicles in use', () => {
      const vehicle: Vehicle = {
        id: '1',
        licensePlate: 'AB-123-CD',
        status: VehicleStatus.IN_USE,
        createdAt: '2023-01-01',
      };

      const result = validateDeletion(vehicle);
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Cannot delete vehicle with status InUse');
    });

    it('should reject deletion of vehicles in maintenance', () => {
      const vehicle: Vehicle = {
        id: '1',
        licensePlate: 'AB-123-CD',
        status: VehicleStatus.MAINTENANCE,
        createdAt: '2023-01-01',
      };

      const result = validateDeletion(vehicle);
      expect(result.isValid).toBe(false);
      expect(result.message).toContain('Cannot delete vehicle with status Maintenance');
    });
  });
});
