import React, { useState, useEffect } from 'react';
import type { Vehicle, CreateVehicleRequest, UpdateVehicleRequest } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import { validateCreateVehicle, validateStatusTransition } from '../utils/validators';

interface ValidationError {
  field: string;
  message: string;
}
import {
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';

interface VehicleFormProps {
  vehicle?: Vehicle;
  onSubmit: (vehicle: CreateVehicleRequest | UpdateVehicleRequest) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  maintenanceStats?: { currentCount: number; maxAllowed: number; totalVehicles: number } | null;
}

export const VehicleForm: React.FC<VehicleFormProps> = ({
  vehicle,
  onSubmit,
  onCancel,
  loading = false,
  maintenanceStats
}) => {
  const [formData, setFormData] = useState<CreateVehicleRequest>({
    licensePlate: ''
  });

  const [updateData, setUpdateData] = useState<UpdateVehicleRequest>({
    id: '',
    licensePlate: '',
    status: VehicleStatus.AVAILABLE
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (vehicle) {
      setUpdateData({
        id: vehicle.id,
        licensePlate: vehicle.licensePlate,
        status: vehicle.status
      });
    }
  }, [vehicle]);

  const handleInputChange = (field: keyof (CreateVehicleRequest & UpdateVehicleRequest), value: string | VehicleStatus) => {
    if (vehicle) {
      setUpdateData((prev: UpdateVehicleRequest) => ({ ...prev, [field]: value }));
    } else {
      setFormData((prev: CreateVehicleRequest) => ({ ...prev, [field]: value }));
    }
    // Clear error for this field when user starts typing
    setErrors((prev: ValidationError[]) => prev.filter(error => error.field !== field));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let validationErrors: ValidationError[] = [];
    
    if (vehicle) {
      // For updates, validate the update data
      if (updateData.status && updateData.status !== vehicle.status) {
        const statusValidation = validateStatusTransition(vehicle.status, updateData.status);
        if (!statusValidation.isValid) {
          validationErrors.push({ field: 'status', message: statusValidation.message || 'Invalid status transition' });
        }
        
        // Check maintenance capacity if changing to Maintenance
        if (updateData.status === VehicleStatus.MAINTENANCE && maintenanceStats) {
          if (maintenanceStats.currentCount >= maintenanceStats.maxAllowed) {
            validationErrors.push({ 
              field: 'status', 
              message: `Maintenance capacity limit reached. Maximum ${maintenanceStats.maxAllowed} vehicles allowed in maintenance (5% of ${maintenanceStats.totalVehicles} total vehicles).` 
            });
          }
        }
      }
    } else {
      // For creation, validate the create data
      validationErrors = validateCreateVehicle(formData);
    }
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (vehicle) {
        await onSubmit({ ...updateData, id: vehicle.id } as UpdateVehicleRequest);
      } else {
        await onSubmit(formData);
      }
    } catch {
      // Error handling is done in parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldError = (field: string) => {
    return errors.find(error => error.field === field)?.message;
  };

  const getValidStatusOptions = (currentStatus?: VehicleStatus): VehicleStatus[] => {
    if (!currentStatus) return [VehicleStatus.AVAILABLE, VehicleStatus.IN_USE, VehicleStatus.MAINTENANCE];
    
    const validTransitions: Record<VehicleStatus, VehicleStatus[]> = {
      [VehicleStatus.AVAILABLE]: [VehicleStatus.IN_USE, VehicleStatus.MAINTENANCE],
      [VehicleStatus.IN_USE]: [VehicleStatus.AVAILABLE, VehicleStatus.MAINTENANCE],
      [VehicleStatus.MAINTENANCE]: [VehicleStatus.AVAILABLE]
    };
    
    return validTransitions[currentStatus] || [];
  };

  return (
    <Card>
      <CardContent>
        {/* Form Header */}
        <Box textAlign="center" mb={3}>
          <Typography variant="h5" component="h3" gutterBottom>
            {vehicle ? 'Update Vehicle' : 'Add New Vehicle'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {vehicle 
              ? 'Modify vehicle information and status' 
              : 'Add a new vehicle to your fleet'
            }
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit}>
          <Box display="flex" flexDirection="column" gap={3}>
            {/* License Plate */}
            <TextField
              fullWidth
              label="License Plate"
              required
              value={vehicle ? updateData.licensePlate : formData.licensePlate}
              onChange={(e) => handleInputChange('licensePlate', e.target.value.toUpperCase())}
              placeholder="ABC-123"
              error={!!getFieldError('licensePlate')}
              helperText={getFieldError('licensePlate') || 'Format: XX-XXX-XX (e.g., ABC-123)'}
              inputProps={{ maxLength: 9 }}
            />

            {/* Status (only for updates) */}
            {vehicle && (
              <FormControl fullWidth error={!!getFieldError('status')}>
                <InputLabel>Vehicle Status</InputLabel>
                <Select
                  value={updateData.status || vehicle.status}
                  onChange={(e) => handleInputChange('status', e.target.value as VehicleStatus)}
                  label="Vehicle Status"
                >
                  {getValidStatusOptions(vehicle.status).map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </Select>
                {getFieldError('status') && (
                  <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {getFieldError('status')}
                  </Typography>
                )}
                {maintenanceStats && (
                  <Alert severity="info" sx={{ mt: 1 }}>
                    Maintenance: {maintenanceStats.currentCount}/{maintenanceStats.maxAllowed} vehicles
                  </Alert>
                )}
              </FormControl>
            )}
          </Box>

          {/* Form Actions */}
          <Box display="flex" justifyContent="flex-end" gap={2} mt={4} pt={2} borderTop="1px solid" borderColor="divider">
            <Button
              variant="outlined"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting || loading}
            >
              {isSubmitting ? 'Saving...' : (vehicle ? 'Update Vehicle' : 'Add Vehicle')}
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
