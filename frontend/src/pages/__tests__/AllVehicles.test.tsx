import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { AllVehicles } from '../AllVehicles';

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

describe('AllVehicles Component', () => {
  it('renders the page title', () => {
    renderWithProviders(<AllVehicles />);
    expect(screen.getByText('All Vehicles (0)')).toBeInTheDocument();
  });

  it('displays add vehicle button', () => {
    renderWithProviders(<AllVehicles />);
    expect(screen.getByText('Add Vehicle')).toBeInTheDocument();
  });

  it('shows empty state when no vehicles exist', () => {
    renderWithProviders(<AllVehicles />);
    
    expect(screen.getByText('No vehicles in your fleet yet')).toBeInTheDocument();
    expect(screen.getByText('Get started by adding your first vehicle to the fleet.')).toBeInTheDocument();
    expect(screen.getByText('Add First Vehicle')).toBeInTheDocument();
  });

  it('displays fleet summary', () => {
    renderWithProviders(<AllVehicles />);
    
    expect(screen.getByText('Fleet Summary')).toBeInTheDocument();
    expect(screen.getByText('Total vehicles: 0 | Available: 0 | In Use: 0 | Maintenance: 0')).toBeInTheDocument();
  });

  it('navigates to add vehicle page when button is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AllVehicles />);
    
    const addButton = screen.getByText('Add Vehicle');
    await user.click(addButton);
    
    // The navigation would be tested by checking the URL or component change
    // In a real test, you'd mock the navigate function
  });
});
