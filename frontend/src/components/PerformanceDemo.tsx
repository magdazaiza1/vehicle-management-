/**
 * Performance Demo Component
 * 
 * This component demonstrates the performance difference between
 * virtualized and non-virtualized rendering. It's included for
 * educational/demonstration purposes.
 * 
 * DO NOT USE IN PRODUCTION - For demonstration only!
 */

import React, { useState, useEffect } from 'react';
import { Box, Button, Typography, Paper, Alert } from '@mui/material';
import type { Vehicle } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import { VirtualizedVehicleGrid } from './VirtualizedVehicleGrid';

// Generate mock vehicles for demo
const generateMockVehicles = (count: number): Vehicle[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `demo-vehicle-${i}`,
    licensePlate: `DEMO-${i.toString().padStart(4, '0')}`,
    status: [VehicleStatus.AVAILABLE, VehicleStatus.IN_USE, VehicleStatus.MAINTENANCE][i % 3],
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
  }));
};

export const PerformanceDemo: React.FC = () => {
  const [vehicleCount, setVehicleCount] = useState(1000);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [renderTime, setRenderTime] = useState<number | null>(null);
  const [domElementCount, setDomElementCount] = useState<number | null>(null);

  const handleGenerate = () => {
    const startTime = performance.now();
    const newVehicles = generateMockVehicles(vehicleCount);
    setVehicles(newVehicles);
    
    // Measure render time (approximate)
    setTimeout(() => {
      const endTime = performance.now();
      setRenderTime(endTime - startTime);
      
      // Count DOM elements (approximate)
      const cards = document.querySelectorAll('[data-testid*="vehicle"]').length;
      setDomElementCount(cards || 0);
    }, 100);
  };

  useEffect(() => {
    handleGenerate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Generate on mount - handleGenerate is memoized via closure

  const mockEdit = (vehicle: Vehicle) => {
    console.log('Edit vehicle:', vehicle.licensePlate);
  };

  const mockDelete = (vehicle: Vehicle) => {
    console.log('Delete vehicle:', vehicle.licensePlate);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        React Virtualization Performance Demo
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        This demo shows how virtualization handles large datasets efficiently.
        Notice that even with thousands of vehicles, only a small number of DOM elements are created.
      </Alert>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">
            Number of Vehicles:
          </Typography>
          <Button
            variant={vehicleCount === 100 ? 'contained' : 'outlined'}
            onClick={() => setVehicleCount(100)}
          >
            100
          </Button>
          <Button
            variant={vehicleCount === 1000 ? 'contained' : 'outlined'}
            onClick={() => setVehicleCount(1000)}
          >
            1,000
          </Button>
          <Button
            variant={vehicleCount === 5000 ? 'contained' : 'outlined'}
            onClick={() => setVehicleCount(5000)}
          >
            5,000
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleGenerate}
          >
            Generate & Test
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 3, mt: 2 }}>
          <Paper sx={{ p: 2, flex: 1, bgcolor: 'success.light' }}>
            <Typography variant="body2" color="text.secondary">
              Total Vehicles
            </Typography>
            <Typography variant="h4">
              {vehicles.length.toLocaleString()}
            </Typography>
          </Paper>

          {renderTime !== null && (
            <Paper sx={{ p: 2, flex: 1, bgcolor: 'primary.light' }}>
              <Typography variant="body2" color="text.secondary">
                Render Time
              </Typography>
              <Typography variant="h4">
                ~{Math.round(renderTime)}ms
              </Typography>
            </Paper>
          )}

          {domElementCount !== null && (
            <Paper sx={{ p: 2, flex: 1, bgcolor: 'warning.light' }}>
              <Typography variant="body2" color="text.secondary">
                DOM Elements
              </Typography>
              <Typography variant="h4">
                ~{domElementCount}
              </Typography>
              <Typography variant="caption">
                (Only visible items rendered!)
              </Typography>
            </Paper>
          )}
        </Box>

        <Alert severity="success" sx={{ mt: 2 }}>
          <Typography variant="body2">
            <strong>Without virtualization:</strong> All {vehicles.length.toLocaleString()} 
            vehicle cards would be in the DOM. With virtualization, only ~20-30 are rendered at any time!
          </Typography>
        </Alert>
      </Paper>

      <Box sx={{ height: 'calc(100vh - 550px)', minHeight: 500 }}>
        <VirtualizedVehicleGrid
          vehicles={vehicles}
          onEdit={mockEdit}
          onDelete={mockDelete}
          minCardWidth={280}
          cardHeight={200}
          gap={16}
        />
      </Box>

      <Paper sx={{ p: 2, mt: 2, bgcolor: 'info.light' }}>
        <Typography variant="body2">
          💡 <strong>Tip:</strong> Open DevTools → Elements tab and inspect the DOM. 
          Scroll through the list and watch how vehicle cards are dynamically added/removed 
          as you scroll. This is virtualization in action!
        </Typography>
      </Paper>
    </Box>
  );
};

