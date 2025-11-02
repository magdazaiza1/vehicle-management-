import React from 'react';
import type { Vehicle } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import {
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Box,
  IconButton,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  DirectionsCar as CarIcon,
} from '@mui/icons-material';

interface VehicleCardProps {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ 
  vehicle, 
  onEdit, 
  onDelete
}) => {
  const getStatusColor = (status: VehicleStatus) => {
    switch (status) {
      case VehicleStatus.AVAILABLE:
        return 'success';
      case VehicleStatus.IN_USE:
        return 'primary';
      case VehicleStatus.MAINTENANCE:
        return 'warning';
      default:
        return 'default';
    }
  };

  const createdDate = new Date(vehicle.createdAt).toLocaleDateString();

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Box display="flex" alignItems="center">
            <CarIcon sx={{ mr: 1, color: 'text.secondary' }} />
            <Box>
              <Typography variant="h6" component="h3">
                {vehicle.licensePlate}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ID: {vehicle.id.slice(0, 8)}
              </Typography>
            </Box>
          </Box>
          <Chip
            label={vehicle.status}
            color={getStatusColor(vehicle.status) as 'success' | 'warning' | 'default'}
            size="small"
          />
        </Box>

        {/* Vehicle Info */}
        <Box mb={2}>
          <Typography variant="body2" color="text.secondary">
            Added: {createdDate}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Updated: {new Date().toLocaleDateString()}
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box display="flex" gap={1}>
          <Button
            variant="contained"
            size="small"
            startIcon={<EditIcon />}
            onClick={() => onEdit(vehicle)}
            sx={{ flexGrow: 1 }}
          >
            Edit
          </Button>
          
          {vehicle.status === VehicleStatus.AVAILABLE && (
            <IconButton
              color="error"
              size="small"
              onClick={() => onDelete(vehicle)}
            >
              <DeleteIcon />
            </IconButton>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};
