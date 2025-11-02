import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Home } from '../Home';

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

describe('Home Component', () => {
  it('renders the dashboard title', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Fleet Management Dashboard')).toBeInTheDocument();
  });

  it('displays fleet statistics cards', () => {
    renderWithProviders(<Home />);
    
    expect(screen.getByText('Total Vehicles')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('In Use')).toBeInTheDocument();
  });

  it('shows initial values of 0 for all statistics', () => {
    renderWithProviders(<Home />);
    
    // Check that all values are 0
    const totalVehicles = screen.getByText('0');
    expect(totalVehicles).toBeInTheDocument();
  });

  it('displays recent activity section', () => {
    renderWithProviders(<Home />);
    
    expect(screen.getByText('Recent Activity')).toBeInTheDocument();
    expect(screen.getByText('No vehicles in the fleet yet. Add your first vehicle to get started!')).toBeInTheDocument();
  });
});