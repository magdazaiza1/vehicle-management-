import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VirtualizedVehicleGrid } from '../VirtualizedVehicleGrid';
import type { Vehicle } from '../../types/vehicle.types';
import { VehicleStatus } from '../../types/vehicle.types';

// Mock react-virtualized components
vi.mock('react-virtualized', () => ({
  AutoSizer: ({ children }: { children: (size: { width: number; height: number }) => React.ReactNode }) => 
    children({ width: 1200, height: 800 }),
  Grid: ({ cellRenderer, columnCount, rowCount }: { cellRenderer: (params: { columnIndex: number; key: string; rowIndex: number; style: React.CSSProperties }) => React.ReactNode; columnCount: number; rowCount: number }) => {
    // Render a subset of cells for testing
    const cells = [];
    for (let row = 0; row < Math.min(3, rowCount); row++) {
      for (let col = 0; col < Math.min(4, columnCount); col++) {
        const cell = cellRenderer({
          columnIndex: col,
          key: `${row}-${col}`,
          rowIndex: row,
          style: { position: 'absolute', left: col * 300, top: row * 220 },
        });
        cells.push(cell);
      }
    }
    return <div data-testid="virtualized-grid">{cells}</div>;
  },
}));

// Mock VehicleCard component
vi.mock('../VehicleCard', () => ({
  VehicleCard: ({ vehicle, onEdit, onDelete }: { vehicle: Vehicle; onEdit: (v: Vehicle) => void; onDelete: (v: Vehicle) => void }) => (
    <div data-testid={`vehicle-card-${vehicle.id}`}>
      <div data-testid="license-plate">{vehicle.licensePlate}</div>
      <div data-testid="status">{vehicle.status}</div>
      <button onClick={() => onEdit(vehicle)}>Edit</button>
      <button onClick={() => onDelete(vehicle)}>Delete</button>
    </div>
  ),
}));

describe('VirtualizedVehicleGrid', () => {
  const mockVehicles: Vehicle[] = Array.from({ length: 100 }, (_, i) => ({
    id: `vehicle-${i}`,
    licensePlate: `ABC-${i.toString().padStart(3, '0')}`,
    status: VehicleStatus.AVAILABLE,
    createdAt: new Date().toISOString(),
  }));

  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  it('renders without crashing', () => {
    render(
      <VirtualizedVehicleGrid
        vehicles={mockVehicles}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByTestId('virtualized-grid')).toBeInTheDocument();
  });

  it('renders vehicle cards for visible items', () => {
    render(
      <VirtualizedVehicleGrid
        vehicles={mockVehicles}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    // Should render some vehicle cards (not all 100)
    const cards = screen.getAllByTestId(/vehicle-card-/);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThan(mockVehicles.length);
  });

  it('renders with custom dimensions', () => {
    render(
      <VirtualizedVehicleGrid
        vehicles={mockVehicles}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        minCardWidth={300}
        cardHeight={220}
        gap={24}
      />
    );

    expect(screen.getByTestId('virtualized-grid')).toBeInTheDocument();
  });

  it('handles empty vehicle list', () => {
    render(
      <VirtualizedVehicleGrid
        vehicles={[]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByTestId('virtualized-grid')).toBeInTheDocument();
    expect(screen.queryAllByTestId(/vehicle-card-/)).toHaveLength(0);
  });

  it('calls onEdit when edit is clicked', () => {
    render(
      <VirtualizedVehicleGrid
        vehicles={mockVehicles}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const editButtons = screen.getAllByText('Edit');
    if (editButtons.length > 0) {
      editButtons[0].click();
      expect(mockOnEdit).toHaveBeenCalled();
    }
  });

  it('calls onDelete when delete is clicked', () => {
    render(
      <VirtualizedVehicleGrid
        vehicles={mockVehicles}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const deleteButtons = screen.getAllByText('Delete');
    if (deleteButtons.length > 0) {
      deleteButtons[0].click();
      expect(mockOnDelete).toHaveBeenCalled();
    }
  });

  it('displays correct vehicle information', () => {
    const singleVehicle: Vehicle[] = [{
      id: 'test-1',
      licensePlate: 'TEST-123',
      status: VehicleStatus.AVAILABLE,
      createdAt: new Date().toISOString(),
    }];

    render(
      <VirtualizedVehicleGrid
        vehicles={singleVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('TEST-123')).toBeInTheDocument();
    expect(screen.getByText('AVAILABLE')).toBeInTheDocument();
  });
});

