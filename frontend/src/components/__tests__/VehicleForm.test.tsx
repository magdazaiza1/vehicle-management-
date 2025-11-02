import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VehicleForm } from '../VehicleForm';
import { VehicleStatus } from '@vehicle-management/shared';

const mockOnSubmit = vi.fn();
const mockOnCancel = vi.fn();

const mockMaintenanceStats = {
  currentCount: 1,
  maxAllowed: 2,
  totalVehicles: 10,
};

describe('VehicleForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render create form by default', () => {
    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Add New Vehicle')).toBeInTheDocument();
    expect(screen.getByText('Add a new vehicle to your fleet')).toBeInTheDocument();
    expect(screen.getByLabelText('License Plate')).toBeInTheDocument();
    expect(screen.getByText('Add Vehicle')).toBeInTheDocument();
  });

  it('should render update form when vehicle is provided', () => {
    const mockVehicle = {
      id: '1',
      licensePlate: 'ABC-123',
      status: VehicleStatus.AVAILABLE,
      createdAt: '2024-01-01T00:00:00.000Z',
    };

    render(
      <VehicleForm
        vehicle={mockVehicle}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByText('Update Vehicle')).toBeInTheDocument();
    expect(screen.getByText('Modify vehicle information and status')).toBeInTheDocument();
    expect(screen.getByDisplayValue('ABC-123')).toBeInTheDocument();
    expect(screen.getByText('Update Vehicle')).toBeInTheDocument();
  });

  it('should call onSubmit with form data when submitted', async () => {
    const user = userEvent.setup();

    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const licensePlateInput = screen.getByLabelText('License Plate');
    const submitButton = screen.getByText('Add Vehicle');

    await user.type(licensePlateInput, 'XYZ-789');
    await user.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      licensePlate: 'XYZ-789',
    });
  });

  it('should call onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();

    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    await user.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('should show validation error for invalid license plate', async () => {
    const user = userEvent.setup();

    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const licensePlateInput = screen.getByLabelText('License Plate');
    const submitButton = screen.getByText('Add Vehicle');

    await user.type(licensePlateInput, 'INVALID');
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/License plate must be in format XX-XXX-XX/)).toBeInTheDocument();
    });
  });

  it('should show maintenance stats when provided', () => {
    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        maintenanceStats={mockMaintenanceStats}
      />
    );

    expect(screen.getByText('Maintenance: 1/2 vehicles')).toBeInTheDocument();
  });

  it('should show loading state when submitting', () => {
    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        loading={true}
      />
    );

    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  it('should disable form when loading', () => {
    render(
      <VehicleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        loading={true}
      />
    );

    const submitButton = screen.getByText('Saving...');
    expect(submitButton).toBeDisabled();
  });

  it('should show status field for update form', () => {
    const mockVehicle = {
      id: '1',
      licensePlate: 'ABC-123',
      status: VehicleStatus.AVAILABLE,
      createdAt: '2024-01-01T00:00:00.000Z',
    };

    render(
      <VehicleForm
        vehicle={mockVehicle}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByLabelText('Vehicle Status')).toBeInTheDocument();
  });

  it('should allow status change for update form', async () => {
    const user = userEvent.setup();
    const mockVehicle = {
      id: '1',
      licensePlate: 'ABC-123',
      status: VehicleStatus.AVAILABLE,
      createdAt: '2024-01-01T00:00:00.000Z',
    };

    render(
      <VehicleForm
        vehicle={mockVehicle}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    const statusSelect = screen.getByLabelText('Vehicle Status');
    await user.click(statusSelect);

    const inUseOption = screen.getByText('In Use');
    await user.click(inUseOption);

    const submitButton = screen.getByText('Update Vehicle');
    await user.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      id: '1',
      licensePlate: 'ABC-123',
      status: VehicleStatus.IN_USE,
    });
  });
});
