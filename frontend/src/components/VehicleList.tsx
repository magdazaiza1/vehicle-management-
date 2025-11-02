import React, { useState } from 'react';
import type { Vehicle, VehicleFilters } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import { ConfirmDialog } from './ConfirmDialog';
import { VirtualizedVehicleList } from './VirtualizedVehicleList';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Paper,
} from '@mui/material';
import { Search as SearchIcon, ViewModule as CardsIcon, ViewList as TableIcon } from '@mui/icons-material';

type ViewMode = 'cards' | 'table';

interface VehicleListProps {
  vehicles: Vehicle[];
  loading: boolean;
  error: string | null;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  onRefresh: () => void;
  filters?: VehicleFilters;
  onFiltersChange?: (filters: VehicleFilters) => void;
  maintenanceStats?: { currentCount: number; maxAllowed: number; totalVehicles: number } | null;
}

export const VehicleList: React.FC<VehicleListProps> = ({
  vehicles,
  loading,
  error,
  onEdit,
  onDelete,
  onRefresh,
  filters = {},
  onFiltersChange,
}) => {
  const [deleteConfirm, setDeleteConfirm] = useState<Vehicle | null>(null);
  const [searchTerm, setSearchTerm] = useState(filters.search || '');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');

  const handleDeleteClick = (vehicle: Vehicle) => {
    setDeleteConfirm(vehicle);
  };

  const handleDeleteConfirm = async () => {
    if (deleteConfirm) {
      await onDelete(deleteConfirm);
      setDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (onFiltersChange) {
      onFiltersChange({ ...filters, search: value });
    }
  };

  const handleStatusFilterChange = (status: VehicleStatus | 'all') => {
    if (onFiltersChange) {
      onFiltersChange({ 
        ...filters, 
        status: status === 'all' ? undefined : status 
      });
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <LoadingSpinner size={60} text="Loading vehicles..." />
      </Box>
    );
  }

  if (error) {
    return (
      <Box py={4}>
        <ErrorMessage message={error} onRetry={onRefresh} />
      </Box>
    );
  }

  const availableCount = vehicles.filter(v => v.status === VehicleStatus.AVAILABLE).length;
  const inUseCount = vehicles.filter(v => v.status === VehicleStatus.IN_USE).length;
  const maintenanceCount = vehicles.filter(v => v.status === VehicleStatus.MAINTENANCE).length;

  return (
    <Box>
      {/* Fleet Status Summary */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Fleet Status Overview</Typography>
            <Typography variant="body2" color="text.secondary">
              {vehicles.length} total vehicles
            </Typography>
          </Box>
          
          <Box display="flex" gap={2} flexWrap="wrap">
            <Box flex="1" minWidth="200px">
              <Paper sx={{ p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}>
                <Typography variant="h4" fontWeight="bold">
                  {availableCount}
                </Typography>
                <Typography variant="body2">Available</Typography>
              </Paper>
            </Box>
            <Box flex="1" minWidth="200px">
              <Paper sx={{ p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                <Typography variant="h4" fontWeight="bold">
                  {inUseCount}
                </Typography>
                <Typography variant="body2">In Use</Typography>
              </Paper>
            </Box>
            <Box flex="1" minWidth="200px">
              <Paper sx={{ p: 2, bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                <Typography variant="h4" fontWeight="bold">
                  {maintenanceCount}
                </Typography>
                <Typography variant="body2">Maintenance</Typography>
              </Paper>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Search and Filter Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Vehicle Management</Typography>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, newMode) => newMode && setViewMode(newMode)}
              size="small"
            >
              <ToggleButton value="cards">
                <CardsIcon />
              </ToggleButton>
              <ToggleButton value="table">
                <TableIcon />
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          <Box display="flex" gap={2} flexWrap="wrap">
            <Box flex="1" minWidth="300px">
              <TextField
                fullWidth
                label="Search Vehicles"
                placeholder="Search by license plate..."
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Box>
            <Box flex="1" minWidth="300px">
              <FormControl fullWidth>
                <InputLabel>Filter by Status</InputLabel>
                <Select
                  value={filters.status || 'all'}
                  onChange={(e) => handleStatusFilterChange(e.target.value as VehicleStatus | 'all')}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value={VehicleStatus.AVAILABLE}>Available</MenuItem>
                  <MenuItem value={VehicleStatus.IN_USE}>In Use</MenuItem>
                  <MenuItem value={VehicleStatus.MAINTENANCE}>Maintenance</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Vehicle Display */}
      {vehicles.length === 0 ? (
        <Card>
          <Box textAlign="center" py={8}>
            <Typography variant="h6" gutterBottom>
              No vehicles found
            </Typography>
            <Typography color="text.secondary" paragraph>
              {searchTerm || filters.status 
                ? 'Try adjusting your search criteria.' 
                : 'Get started by adding a new vehicle to your fleet.'
              }
            </Typography>
            {!searchTerm && !filters.status && (
              <Button variant="contained" size="large">
                Add First Vehicle
              </Button>
            )}
          </Box>
        </Card>
      ) : viewMode === 'cards' ? (
        <Box sx={{ height: 'calc(100vh - 500px)', minHeight: 600 }}>
          <VirtualizedVehicleList
            vehicles={vehicles}
            onEdit={onEdit}
            onDelete={handleDeleteClick}
            rowHeight={120}
          />
        </Box>
      ) : (
        <Card>
          <Box>
            {/* Table view would go here */}
            <Typography variant="body1" p={2}>
              Table view implementation would go here
            </Typography>
          </Box>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        title="Delete Vehicle"
        message={`Are you sure you want to delete vehicle ${deleteConfirm?.licensePlate}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        variant="danger"
      />
    </Box>
  );
};
