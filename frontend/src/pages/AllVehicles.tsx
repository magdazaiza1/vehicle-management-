import React, { useState, useEffect, useMemo } from 'react';
import { Container, Typography, Box, Button, Grid, Chip, Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem, CircularProgress, Alert, Snackbar, TextField, InputAdornment, Paper } from '@mui/material';
import { Add as AddIcon, Search as SearchIcon, FilterList as FilterIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import type { Vehicle } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import { vehicleService } from '../services/vehicleService';
import { VirtualizedVehicleList } from '../components/VirtualizedVehicleList';

export const AllVehicles: React.FC = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<Vehicle | null>(null);
  const [newStatus, setNewStatus] = useState<VehicleStatus | ''>('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  // Filter and sort state
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'licensePlate' | 'status' | 'createdAt'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    fetchVehicles();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchTerm]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const filters = {
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        search: searchTerm || undefined
      };

      const vehicles = await vehicleService.getAllVehicles(filters);
      setVehicles(vehicles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };


  const handleAddVehicleClick = () => {
    navigate('/add-vehicle');
  };

  const handleEditClick = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setNewStatus(vehicle.status as VehicleStatus);
    setEditDialogOpen(true);
  };

  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setEditingVehicle(null);
    setNewStatus('');
  };

  const handleStatusChange = async () => {
    if (!editingVehicle || !newStatus) return;

    try {
      await vehicleService.updateVehicle(editingVehicle.id, { status: newStatus });
      setSnackbar({ open: true, message: 'Vehicle status updated successfully!', severity: 'success' });
      handleCloseEditDialog();
      fetchVehicles(); // Re-fetch vehicles to update the list
    } catch (err) {
      setSnackbar({ open: true, message: err instanceof Error ? err.message : 'Failed to update status', severity: 'error' });
    }
  };

  const handleDeleteClick = (vehicle: Vehicle) => {
    setDeletingVehicle(vehicle);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeletingVehicle(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingVehicle) return;

    try {
      await vehicleService.deleteVehicle(deletingVehicle.id);
      setSnackbar({ open: true, message: 'Vehicle deleted successfully!', severity: 'success' });
      handleCloseDeleteDialog();
      fetchVehicles(); // Re-fetch vehicles to update the list
    } catch (err) {
      setSnackbar({ open: true, message: err instanceof Error ? err.message : 'Failed to delete vehicle', severity: 'error' });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // Client-side sorting
  const sortedVehicles = useMemo(() => {
    const sortableVehicles = [...vehicles];
    if (sortBy) {
      sortableVehicles.sort((a, b) => {
        const aValue = a[sortBy];
        const bValue = b[sortBy];

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
        }
        if (typeof aValue === 'string' && typeof bValue === 'string' && sortBy === 'createdAt') {
          return sortOrder === 'asc' ? new Date(aValue).getTime() - new Date(bValue).getTime() : new Date(bValue).getTime() - new Date(aValue).getTime();
        }
        return 0;
      });
    }
    return sortableVehicles;
  }, [vehicles, sortBy, sortOrder]);

  // Calculate counts for summary
  const totalVehicles = vehicles.length;
  const availableCount = vehicles.filter(v => v.status === VehicleStatus.AVAILABLE).length;
  const inUseCount = vehicles.filter(v => v.status === VehicleStatus.IN_USE).length;
  const maintenanceCount = vehicles.filter(v => v.status === VehicleStatus.MAINTENANCE).length;

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button onClick={fetchVehicles} sx={{ mt: 2 }}>Retry</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{
          fontWeight: 'bold',
          color: 'var(--text-color)',
          textShadow: 'var(--text-shadow)',
        }}>
          All Vehicles ({totalVehicles})
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddVehicleClick}
          sx={{
            background: 'var(--button-gradient)',
            color: 'white',
            '&:hover': {
              background: 'var(--button-gradient-hover)',
              boxShadow: 'var(--button-shadow-hover)',
            },
          }}
        >
          Add New Vehicle
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 2, mb: 4, borderRadius: 'var(--card-border-radius)', background: 'var(--glass-background)', backdropFilter: 'var(--glass-backdrop-filter)', boxShadow: 'var(--glass-shadow)' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              label="Search by License Plate"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'var(--text-color)' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'var(--border-color)' },
                  '&:hover fieldset': { borderColor: 'var(--primary-color-light)' },
                  '&.Mui-focused fieldset': { borderColor: 'var(--primary-color)' },
                  color: 'var(--text-color)',
                },
                '& .MuiInputLabel-root': { color: 'var(--text-color-secondary)' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small" sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'var(--border-color)' },
                '&:hover fieldset': { borderColor: 'var(--primary-color-light)' },
                '&.Mui-focused fieldset': { borderColor: 'var(--primary-color)' },
                color: 'var(--text-color)',
              },
              '& .MuiInputLabel-root': { color: 'var(--text-color-secondary)' },
              '& .MuiSelect-icon': { color: 'var(--text-color-secondary)' },
            }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value as VehicleStatus | 'ALL')}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value={VehicleStatus.AVAILABLE}>Available</MenuItem>
                <MenuItem value={VehicleStatus.IN_USE}>In Use</MenuItem>
                <MenuItem value={VehicleStatus.MAINTENANCE}>Maintenance</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small" sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'var(--border-color)' },
                '&:hover fieldset': { borderColor: 'var(--primary-color-light)' },
                '&.Mui-focused fieldset': { borderColor: 'var(--primary-color)' },
                color: 'var(--text-color)',
              },
              '& .MuiInputLabel-root': { color: 'var(--text-color-secondary)' },
              '& .MuiSelect-icon': { color: 'var(--text-color-secondary)' },
            }}>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                label="Sort By"
                onChange={(e) => setSortBy(e.target.value as 'licensePlate' | 'status' | 'createdAt')}
              >
                <MenuItem value="licensePlate">License Plate</MenuItem>
                <MenuItem value="status">Status</MenuItem>
                <MenuItem value="createdAt">Date Added</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl fullWidth size="small" sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: 'var(--border-color)' },
                '&:hover fieldset': { borderColor: 'var(--primary-color-light)' },
                '&.Mui-focused fieldset': { borderColor: 'var(--primary-color)' },
                color: 'var(--text-color)',
              },
              '& .MuiInputLabel-root': { color: 'var(--text-color-secondary)' },
              '& .MuiSelect-icon': { color: 'var(--text-color-secondary)' },
            }}>
              <InputLabel>Order</InputLabel>
              <Select
                value={sortOrder}
                label="Order"
                onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              >
                <MenuItem value="asc">Ascending</MenuItem>
                <MenuItem value="desc">Descending</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Chip
                icon={<FilterIcon />}
                label={`${vehicles.length} vehicles`}
                color="primary"
                sx={{
                  background: 'var(--chip-background)',
                  color: 'var(--chip-text-color)',
                  '& .MuiChip-icon': { color: 'var(--chip-text-color)' },
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {vehicles.length === 0 ? (
        <Alert severity="info" sx={{ mt: 4 }}>No vehicles found matching your criteria.</Alert>
      ) : (
        <Box sx={{ height: 'calc(100vh - 600px)', minHeight: 600, mt: 4 }}>
          <VirtualizedVehicleList
            vehicles={sortedVehicles}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
            rowHeight={120}
          />
        </Box>
      )}

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Fleet Summary
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Total vehicles: {totalVehicles} | Available: {availableCount} | In Use: {inUseCount} | Maintenance: {maintenanceCount}
        </Typography>
      </Box>

      {/* Edit Status Dialog */}
      <Dialog open={editDialogOpen} onClose={handleCloseEditDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Edit Vehicle Status - {editingVehicle?.licensePlate}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={newStatus}
              label="Status"
              onChange={(e) => setNewStatus(e.target.value as VehicleStatus)}
            >
              <MenuItem value={VehicleStatus.AVAILABLE}>Available</MenuItem>
              <MenuItem value={VehicleStatus.IN_USE}>In Use</MenuItem>
              <MenuItem value={VehicleStatus.MAINTENANCE}>Maintenance</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEditDialog}>Cancel</Button>
          <Button onClick={handleStatusChange} variant="contained">
            Update Status
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete vehicle with License Plate: <strong>{deletingVehicle?.licensePlate}</strong>?
          </Typography>
          <Typography color="error" sx={{ mt: 1 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};