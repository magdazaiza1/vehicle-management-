import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Vehicle, MaintenanceStats } from '@vehicle-management/shared';
import { vehicleService } from '../services/vehicleService';

interface VehicleContextType {
  vehicles: Vehicle[];
  maintenanceStats: MaintenanceStats | null;
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  addVehicle: (licensePlate: string) => Promise<void>;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useVehicles = () => {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
};

interface VehicleProviderProps {
  children: ReactNode;
}

export const VehicleProvider: React.FC<VehicleProviderProps> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceStats, setMaintenanceStats] = useState<MaintenanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [vehiclesData, statsData] = await Promise.all([
        vehicleService.getAllVehicles(),
        vehicleService.getMaintenanceStats()
      ]);
      setVehicles(vehiclesData);
      setMaintenanceStats(statsData);
    } catch (err) {
      console.error('Failed to fetch vehicle data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load vehicle data');
    } finally {
      setLoading(false);
    }
  };

  const addVehicle = async (licensePlate: string) => {
    try {
      const newVehicle = await vehicleService.createVehicle({ licensePlate });
      setVehicles(prev => [...prev, newVehicle]);
      await refreshData(); // Refresh stats
    } catch (err) {
      console.error('Failed to add vehicle:', err);
      throw err;
    }
  };

  const updateVehicle = async (id: string, updates: Partial<Vehicle>) => {
    try {
      const updatedVehicle = await vehicleService.updateVehicle(id, updates);
      setVehicles(prev => prev.map(v => v.id === id ? updatedVehicle : v));
      await refreshData(); // Refresh stats
    } catch (err) {
      console.error('Failed to update vehicle:', err);
      throw err;
    }
  };

  const deleteVehicle = async (id: string) => {
    try {
      await vehicleService.deleteVehicle(id);
      setVehicles(prev => prev.filter(v => v.id !== id));
      await refreshData(); // Refresh stats
    } catch (err) {
      console.error('Failed to delete vehicle:', err);
      throw err;
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const value: VehicleContextType = {
    vehicles,
    maintenanceStats,
    loading,
    error,
    refreshData,
    addVehicle,
    updateVehicle,
    deleteVehicle,
  };

  return (
    <VehicleContext.Provider value={value}>
      {children}
    </VehicleContext.Provider>
  );
};
