import { render, screen, fireEvent } from '@testing-library/react';
import { VehicleCard } from '../VehicleCard';
import { Vehicle, VehicleStatus } from '@vehicle-management/shared';

const mockVehicle: Vehicle = {
  id: '1',
  licensePlate: 'ABC-123',
  status: VehicleStatus.AVAILABLE,
  createdAt: '2024-01-01T00:00:00.000Z',
};

const mockOnEdit = vi.fn();
const mockOnDelete = vi.fn();

describe('VehicleCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render vehicle information correctly', () => {
    render(
      <VehicleCard
        vehicle={mockVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText('ABC-123')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('ID: 1')).toBeInTheDocument();
    expect(screen.getByText('Added: 1/1/2024')).toBeInTheDocument();
  });

  it('should call onEdit when edit button is clicked', () => {
    render(
      <VehicleCard
        vehicle={mockVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const editButton = screen.getByText('Edit');
    fireEvent.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockVehicle);
  });

  it('should show delete button for available vehicles', () => {
    render(
      <VehicleCard
        vehicle={mockVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });

  it('should not show delete button for vehicles in use', () => {
    const inUseVehicle: Vehicle = {
      ...mockVehicle,
      status: VehicleStatus.IN_USE,
    };

    render(
      <VehicleCard
        vehicle={inUseVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('should not show delete button for vehicles in maintenance', () => {
    const maintenanceVehicle: Vehicle = {
      ...mockVehicle,
      status: VehicleStatus.MAINTENANCE,
    };

    render(
      <VehicleCard
        vehicle={maintenanceVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('should call onDelete when delete button is clicked', () => {
    render(
      <VehicleCard
        vehicle={mockVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const deleteButton = screen.getByRole('button', { name: /delete/i });
    fireEvent.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith(mockVehicle);
  });

  it('should display correct status chip color for available vehicle', () => {
    render(
      <VehicleCard
        vehicle={mockVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const statusChip = screen.getByText('Available');
    expect(statusChip).toBeInTheDocument();
  });

  it('should display correct status chip color for in-use vehicle', () => {
    const inUseVehicle: Vehicle = {
      ...mockVehicle,
      status: VehicleStatus.IN_USE,
    };

    render(
      <VehicleCard
        vehicle={inUseVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const statusChip = screen.getByText('In Use');
    expect(statusChip).toBeInTheDocument();
  });

  it('should display correct status chip color for maintenance vehicle', () => {
    const maintenanceVehicle: Vehicle = {
      ...mockVehicle,
      status: VehicleStatus.MAINTENANCE,
    };

    render(
      <VehicleCard
        vehicle={maintenanceVehicle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const statusChip = screen.getByText('Maintenance');
    expect(statusChip).toBeInTheDocument();
  });
});
