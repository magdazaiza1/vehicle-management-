import React from 'react';
import { AutoSizer, List } from 'react-virtualized';
import type { ListRowProps } from 'react-virtualized';
import { Box } from '@mui/material';
import type { Vehicle } from '../types/vehicle.types';
import { VehicleRow } from './VehicleRow';
import 'react-virtualized/styles.css';

interface VirtualizedVehicleListProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  rowHeight?: number;
}

export const VirtualizedVehicleList: React.FC<VirtualizedVehicleListProps> = ({
  vehicles,
  onEdit,
  onDelete,
  rowHeight = 120
}) => {
  const rowRenderer = ({ index, key, style }: ListRowProps) => {
    const vehicle = vehicles[index];

    return (
      <div key={key} style={style}>
        <VehicleRow
          vehicle={vehicle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    );
  };

  return (
    <Box sx={{ width: '100%', height: '100%', minHeight: 400 }}>
      <AutoSizer>
        {({ height, width }) => (
          <List
            width={width}
            height={height}
            rowCount={vehicles.length}
            rowHeight={rowHeight}
            rowRenderer={rowRenderer}
            overscanRowCount={3}
            style={{ outline: 'none' }}
          />
        )}
      </AutoSizer>
    </Box>
  );
};

