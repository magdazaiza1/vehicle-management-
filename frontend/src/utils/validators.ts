import type { CreateVehicleRequest, UpdateVehicleRequest, Vehicle } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';

export interface ValidationError {
  field: string;
  message: string;
}

export const validateCreateVehicle = (vehicle: CreateVehicleRequest): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Required fields
  if (!vehicle.licensePlate?.trim()) {
    errors.push({ field: 'licensePlate', message: 'License plate is required' });
  } else if (!isValidLicensePlate(vehicle.licensePlate)) {
    errors.push({ field: 'licensePlate', message: 'License plate must be in format ABC-123' });
  }

  return errors;
};

export const validateUpdateVehicle = (vehicle: UpdateVehicleRequest): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (vehicle.licensePlate !== undefined) {
    if (!vehicle.licensePlate?.trim()) {
      errors.push({ field: 'licensePlate', message: 'License plate is required' });
    } else if (!isValidLicensePlate(vehicle.licensePlate)) {
      errors.push({ field: 'licensePlate', message: 'License plate must be in format ABC-123' });
    }
  }

  if (vehicle.status !== undefined && !Object.values(VehicleStatus).includes(vehicle.status)) {
    errors.push({ field: 'status', message: 'Invalid status' });
  }

  return errors;
};

export const isValidLicensePlate = (licensePlate: string): boolean => {
  // Format: ABC-123 (3 letters, dash, 3 numbers)
  return /^[A-Z]{3}-[0-9]{3}$/i.test(licensePlate);
};

export const validateStatusTransition = (
  currentStatus: VehicleStatus,
  newStatus: VehicleStatus
): { isValid: boolean; message?: string } => {
  // Status transition rules
  const validTransitions: Record<VehicleStatus, VehicleStatus[]> = {
    [VehicleStatus.AVAILABLE]: [VehicleStatus.IN_USE, VehicleStatus.MAINTENANCE],
    [VehicleStatus.IN_USE]: [VehicleStatus.AVAILABLE, VehicleStatus.MAINTENANCE],
    [VehicleStatus.MAINTENANCE]: [VehicleStatus.AVAILABLE] // ONLY allowed transition FROM Maintenance
  };

  if (currentStatus === newStatus) {
    return { isValid: true };
  }

  if (!validTransitions[currentStatus]?.includes(newStatus)) {
    if (currentStatus === VehicleStatus.MAINTENANCE && newStatus === VehicleStatus.IN_USE) {
      return {
        isValid: false,
        message: 'Cannot change status from Maintenance to InUse. Only Available status is allowed from Maintenance.'
      };
    }
    return {
      isValid: false,
      message: `Invalid status transition from ${currentStatus} to ${newStatus}`
    };
  }

  return { isValid: true };
};

export const validateMaintenanceCapacity = (
  vehicles: Vehicle[],
  newStatus: VehicleStatus
): { isValid: boolean; message?: string; currentCount: number; maxAllowed: number } => {
  if (newStatus !== VehicleStatus.MAINTENANCE) {
    return { isValid: true, currentCount: 0, maxAllowed: 0 };
  }

  const totalVehicles = vehicles.length;
  // Allow at least 1 vehicle in maintenance, or 5% of fleet (whichever is higher)
  const maxAllowed = Math.max(1, Math.floor(totalVehicles * 0.05));
  const currentMaintenanceCount = vehicles.filter(v => v.status === VehicleStatus.MAINTENANCE).length;

  if (currentMaintenanceCount >= maxAllowed) {
    return {
      isValid: false,
      message: `Maintenance capacity limit reached. Maximum ${maxAllowed} vehicles allowed in maintenance (5% of ${totalVehicles} total vehicles, minimum 1).`,
      currentCount: currentMaintenanceCount,
      maxAllowed
    };
  }

  return { isValid: true, currentCount: currentMaintenanceCount, maxAllowed };
};

export const validateDeletion = (vehicle: Vehicle): { isValid: boolean; message?: string } => {
  if (vehicle.status === VehicleStatus.IN_USE) {
    return {
      isValid: false,
      message: 'Cannot delete vehicle with status InUse. Only Available vehicles can be deleted.'
    };
  }

  if (vehicle.status === VehicleStatus.MAINTENANCE) {
    return {
      isValid: false,
      message: 'Cannot delete vehicle with status Maintenance. Only Available vehicles can be deleted.'
    };
  }

  return { isValid: true };
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};
