import React from 'react';
import { VehicleStatus } from '@vehicle-management/shared';
import { FormControl, InputLabel, Select, MenuItem, Box } from '@mui/material';
import {
  CheckCircle as AvailableIcon,
  Schedule as InUseIcon,
  Build as MaintenanceIcon,
} from '@mui/icons-material';

interface StatusSelectProps {
  value: VehicleStatus;
  onChange: (status: VehicleStatus) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
  currentStatus?: VehicleStatus;
  availableOptions?: VehicleStatus[];
}

export const StatusSelect: React.FC<StatusSelectProps> = ({
  value,
  onChange,
  disabled = false,
  className = '',
  id,
  name = 'status',
  // currentStatus is reserved for future use with status transition validation
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  currentStatus: _currentStatus,
  availableOptions
}) => {
  const allStatusOptions = [
    { value: VehicleStatus.AVAILABLE, label: 'Available', icon: <AvailableIcon /> },
    { value: VehicleStatus.IN_USE, label: 'In Use', icon: <InUseIcon /> },
    { value: VehicleStatus.MAINTENANCE, label: 'Maintenance', icon: <MaintenanceIcon /> }
  ];

  // Use available options if provided, otherwise show all options
  const statusOptions = availableOptions 
    ? allStatusOptions.filter(option => availableOptions.includes(option.value))
    : allStatusOptions;

  return (
    <FormControl fullWidth disabled={disabled} className={className}>
      <InputLabel id={id}>Status</InputLabel>
      <Select
        labelId={id}
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value as VehicleStatus)}
        label="Status"
      >
        {statusOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            <Box display="flex" alignItems="center" gap={1}>
              {option.icon}
              {option.label}
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};
