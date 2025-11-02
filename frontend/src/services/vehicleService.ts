import type { Vehicle, CreateVehicleRequest, UpdateVehicleRequest, VehicleFilters } from '../types/vehicle.types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Define ApiResponse type locally since it's only used for typing
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

class VehicleService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data: ApiResponse<T> = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || `HTTP error! status: ${response.status}`);
      }

      return data.data as T;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unexpected error occurred');
    }
  }

  async getAllVehicles(filters?: VehicleFilters): Promise<Vehicle[]> {
    const searchParams = new URLSearchParams();
    
    if (filters?.status) {
      searchParams.append('status', filters.status);
    }
    if (filters?.search) {
      searchParams.append('search', filters.search);
    }

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/vehicles?${queryString}` : '/vehicles';
    
    return this.request<Vehicle[]>(endpoint);
  }


  async getVehicleById(id: string): Promise<Vehicle> {
    return this.request<Vehicle>(`/vehicles/${id}`);
  }

  async createVehicle(vehicle: CreateVehicleRequest): Promise<Vehicle> {
    return this.request<Vehicle>('/vehicles', {
      method: 'POST',
      body: JSON.stringify(vehicle),
    });
  }

  async updateVehicle(id: string, vehicle: UpdateVehicleRequest): Promise<Vehicle> {
    return this.request<Vehicle>(`/vehicles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(vehicle),
    });
  }

  async deleteVehicle(id: string): Promise<void> {
    return this.request<void>(`/vehicles/${id}`, {
      method: 'DELETE',
    });
  }

  async getMaintenanceStats(): Promise<{ currentCount: number; maxAllowed: number; totalVehicles: number }> {
    return this.request<{ currentCount: number; maxAllowed: number; totalVehicles: number }>('/vehicles/stats');
  }
}

export const vehicleService = new VehicleService();
