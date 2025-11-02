import { CreateVehicleRequest, UpdateVehicleRequest, VehicleStatus, Vehicle } from '../types/vehicle.types';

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
  newStatus: VehicleStatus,
  vehicleIdBeingUpdated?: string
): { isValid: boolean; message?: string; currentCount: number; maxAllowed: number } => {
  if (newStatus !== VehicleStatus.MAINTENANCE) {
    return { isValid: true, currentCount: 0, maxAllowed: 0 };
  }

  const totalVehicles = vehicles.length;
  
  // Count current maintenance vehicles, excluding the vehicle being updated
  const currentMaintenanceCount = vehicles.filter(v => 
    v.status === VehicleStatus.MAINTENANCE && v.id !== vehicleIdBeingUpdated
  ).length;
  
  // Calculate what the count would be after adding this vehicle to maintenance
  const newMaintenanceCount = currentMaintenanceCount + 1;
  
  // Strict comparison: block if ratio > 0.05 (no rounding)
  const newRatio = newMaintenanceCount / totalVehicles;
  
  if (newRatio > 0.05) {
    const maxAllowed = Math.floor(totalVehicles * 0.05);
    return {
      isValid: false,
      message: 'Maintenance capacity limit reached. Maximum 5% of vehicles can be in maintenance.',
      currentCount: currentMaintenanceCount,
      maxAllowed
    };
  }

  const maxAllowed = Math.floor(totalVehicles * 0.05);
  return { isValid: true, currentCount: currentMaintenanceCount, maxAllowed };
};

export const validateDeletion = (
  vehicle: Vehicle,
  allVehicles: Vehicle[]
): { isValid: boolean; message?: string } => {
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

  // Check if deletion would violate 5% maintenance capacity limit
  const totalVehicles = allVehicles.length;
  const currentMaintenanceCount = allVehicles.filter(v => 
    v.status === VehicleStatus.MAINTENANCE
  ).length;
  
  // Calculate post-deletion values
  const newTotalVehicles = totalVehicles - 1;
  let newMaintenanceCount = currentMaintenanceCount;
  
  // If we're deleting a maintenance vehicle, reduce the maintenance count
  if (vehicle.status === VehicleStatus.MAINTENANCE) {
    newMaintenanceCount = currentMaintenanceCount - 1;
  }
  
  // Avoid division by zero
  if (newTotalVehicles === 0) {
    return { isValid: true }; // Can delete the last vehicle
  }
  
  // Check if post-deletion ratio would exceed 5%
  const postDeleteRatio = newMaintenanceCount / newTotalVehicles;
  
  if (postDeleteRatio > 0.05) {
    return {
      isValid: false,
      message: 'Deletion would violate the 5% maintenance capacity limit. Reduce maintenance vehicles first.'
    };
  }

  return { isValid: true };
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};
