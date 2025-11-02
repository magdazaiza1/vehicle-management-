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
  IconButton
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  DirectionsCar as CarIcon
} from '@mui/icons-material';

interface VehicleRowProps {
  vehicle: Vehicle;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  style?: React.CSSProperties;
}

export const VehicleRow: React.FC<VehicleRowProps> = ({ 
  vehicle, 
  onEdit, 
  onDelete,
  style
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
    <Card 
      sx={{ 
        mb: 2,
        width: '100%',
        ...style
      }}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          {/* Left Section - Vehicle Info */}
          <Box display="flex" alignItems="center" gap={2} flex="1" minWidth="200px">
            <CarIcon sx={{ fontSize: 40, color: 'primary.main' }} />
            <Box>
              <Typography variant="h6" component="h3" fontWeight="bold">
                {vehicle.licensePlate}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ID: {vehicle.id.slice(0, 8)}... • Added: {createdDate}
              </Typography>
            </Box>
          </Box>

          {/* Middle Section - Status */}
          <Box>
            <Chip
              label={vehicle.status}
              color={getStatusColor(vehicle.status) as 'success' | 'warning' | 'default'}
              size="medium"
              sx={{ fontWeight: 'bold', minWidth: 120 }}
            />
          </Box>

          {/* Right Section - Actions */}
          <Box display="flex" gap={1} alignItems="center">
            <Button
              variant="contained"
              size="medium"
              startIcon={<EditIcon />}
              onClick={() => onEdit(vehicle)}
            >
              Edit
            </Button>
            
            {vehicle.status === VehicleStatus.AVAILABLE && (
              <IconButton
                color="error"
                size="medium"
                onClick={() => onDelete(vehicle)}
                sx={{ 
                  border: '1px solid',
                  borderColor: 'error.main'
                }}
              >
                <DeleteIcon />
              </IconButton>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

