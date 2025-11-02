export interface Vehicle {
  id: string; // UUID
  licensePlate: string; // Unique, format: XX-XXX-XX or similar
  status: VehicleStatus;
  createdAt: string; // ISO 8601 format
}

export const VehicleStatus = {
  AVAILABLE: 'AVAILABLE',
  IN_USE: 'IN_USE',
  MAINTENANCE: 'MAINTENANCE'
} as const;

export type VehicleStatus = typeof VehicleStatus[keyof typeof VehicleStatus];

export interface CreateVehicleRequest {
  licensePlate: string;
}

export interface UpdateVehicleRequest {
  id: string;
  licensePlate?: string;
  status?: VehicleStatus;
}

export interface VehicleFilters {
  status?: VehicleStatus;
  search?: string;
}

export interface MaintenanceStats {
  currentCount: number;
  maxAllowed: number;
  totalVehicles: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}
