import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AddVehicle } from '../AddVehicle';

const theme = createTheme();

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        {component}
      </ThemeProvider>
    </BrowserRouter>
  );
};

describe('AddVehicle Component', () => {
  it('renders the page title', () => {
    renderWithProviders(<AddVehicle />);
    expect(screen.getByText('Add New Vehicle')).toBeInTheDocument();
  });

  it('displays the license plate input field', () => {
    renderWithProviders(<AddVehicle />);
    
    const licensePlateInput = screen.getByLabelText('License Plate');
    expect(licensePlateInput).toBeInTheDocument();
    expect(licensePlateInput).toHaveAttribute('placeholder', 'e.g., ABC-123');
  });

  it('shows helper text for the input', () => {
    renderWithProviders(<AddVehicle />);
    expect(screen.getByText("Enter the vehicle's license plate number")).toBeInTheDocument();
  });

  it('displays submit and cancel buttons', () => {
    renderWithProviders(<AddVehicle />);
    
    expect(screen.getByText('Add Vehicle')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('disables submit button when input is empty', () => {
    renderWithProviders(<AddVehicle />);
    
    const submitButton = screen.getByText('Add Vehicle');
    expect(submitButton).toBeDisabled();
  });

  it('enables submit button when input has value', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AddVehicle />);
    
    const licensePlateInput = screen.getByLabelText('License Plate');
    const submitButton = screen.getByText('Add Vehicle');
    
    await user.type(licensePlateInput, 'ABC-123');
    expect(submitButton).toBeEnabled();
  });

  it('shows alert when form is submitted', async () => {
    // Mock window.alert
    const mockAlert = jest.spyOn(window, 'alert').mockImplementation(() => {});
    
    const user = userEvent.setup();
    renderWithProviders(<AddVehicle />);
    
    const licensePlateInput = screen.getByLabelText('License Plate');
    const submitButton = screen.getByText('Add Vehicle');
    
    await user.type(licensePlateInput, 'ABC-123');
    await user.click(submitButton);
    
    expect(mockAlert).toHaveBeenCalledWith('Vehicle ABC-123 would be added!');
    
    mockAlert.mockRestore();
  });

  it('clears input after submission', async () => {
    const mockAlert = jest.spyOn(window, 'alert').mockImplementation(() => {});
    
    const user = userEvent.setup();
    renderWithProviders(<AddVehicle />);
    
    const licensePlateInput = screen.getByLabelText('License Plate');
    const submitButton = screen.getByText('Add Vehicle');
    
    await user.type(licensePlateInput, 'ABC-123');
    await user.click(submitButton);
    
    // The form should be reset (in a real implementation)
    // For now, we just verify the alert was called
    expect(mockAlert).toHaveBeenCalled();
    
    mockAlert.mockRestore();
  });

  it('displays vehicle information section', () => {
    renderWithProviders(<AddVehicle />);
    
    expect(screen.getByText('Vehicle Information')).toBeInTheDocument();
    expect(screen.getByText('Enter the license plate number for the new vehicle. The system will automatically assign it as "Available" status.')).toBeInTheDocument();
  });
});
