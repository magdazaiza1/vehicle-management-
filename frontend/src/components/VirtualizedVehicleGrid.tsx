import React, { useState } from 'react';
import { AutoSizer, Grid } from 'react-virtualized';
import type { GridCellProps } from 'react-virtualized';
import { Box } from '@mui/material';
import type { Vehicle } from '../types/vehicle.types';
import { VehicleCard } from './VehicleCard';
import 'react-virtualized/styles.css';

interface VirtualizedVehicleGridProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  minCardWidth?: number;
  cardHeight?: number;
  gap?: number;
}

export const VirtualizedVehicleGrid: React.FC<VirtualizedVehicleGridProps> = ({
  vehicles,
  onEdit,
  onDelete,
  minCardWidth = 280,
  cardHeight = 200,
  gap = 16,
}) => {
  const [containerWidth, setContainerWidth] = useState(0);

  // Calculate how many columns can fit
  const getColumnCount = (width: number) => {
    if (width === 0) return 1;
    const columns = Math.floor((width + gap) / (minCardWidth + gap));
    return Math.max(1, columns);
  };

  const columnCount = getColumnCount(containerWidth);
  const rowCount = Math.ceil(vehicles.length / columnCount);

  // Calculate actual card width based on available space
  const getCardWidth = (width: number) => {
    const cols = getColumnCount(width);
    return Math.floor((width - gap * (cols - 1)) / cols);
  };

  const cardWidth = getCardWidth(containerWidth);

  const cellRenderer = ({ columnIndex, key, rowIndex, style }: GridCellProps) => {
    const index = rowIndex * columnCount + columnIndex;
    
    if (index >= vehicles.length) {
      return <div key={key} style={style} />;
    }

    const vehicle = vehicles[index];

    return (
      <div
        key={key}
        style={{
          ...style,
          left: Number(style.left) + gap / 2,
          top: Number(style.top) + gap / 2,
          width: cardWidth,
          height: cardHeight,
        }}
      >
        <VehicleCard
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
        {({ height, width }) => {
          // Update container width when it changes
          if (width !== containerWidth) {
            setContainerWidth(width);
          }

          return (
            <Grid
              cellRenderer={cellRenderer}
              columnCount={columnCount}
              columnWidth={cardWidth + gap}
              height={height}
              rowCount={rowCount}
              rowHeight={cardHeight + gap}
              width={width}
              overscanRowCount={2}
              style={{ outline: 'none' }}
            />
          );
        }}
      </AutoSizer>
    </Box>
  );
};

