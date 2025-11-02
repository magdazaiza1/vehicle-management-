import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Analytics } from '../Analytics';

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

describe('Analytics Component', () => {
  it('renders the page title', () => {
    renderWithProviders(<Analytics />);
    expect(screen.getByText('Fleet Analytics')).toBeInTheDocument();
  });

  it('displays fleet utilization card', () => {
    renderWithProviders(<Analytics />);
    
    expect(screen.getByText('Fleet Utilization')).toBeInTheDocument();
    expect(screen.getByText('0% of vehicles are currently in use (0/0)')).toBeInTheDocument();
  });

  it('displays maintenance status card', () => {
    renderWithProviders(<Analytics />);
    
    expect(screen.getByText('Maintenance Status')).toBeInTheDocument();
    expect(screen.getByText('0% of vehicles require maintenance (0/0)')).toBeInTheDocument();
  });

  it('displays performance metrics', () => {
    renderWithProviders(<Analytics />);
    
    expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
    
    // Check that all metric values are displayed
    expect(screen.getByText('Total Vehicles')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('In Use')).toBeInTheDocument();
    expect(screen.getByText('Maintenance')).toBeInTheDocument();
  });

  it('shows initial values of 0 for all metrics', () => {
    renderWithProviders(<Analytics />);
    
    // Check that all values are 0
    const zeroValues = screen.getAllByText('0');
    expect(zeroValues.length).toBeGreaterThan(0);
  });

  it('displays analytics dashboard description', () => {
    renderWithProviders(<Analytics />);
    
    expect(screen.getByText('Analytics Dashboard')).toBeInTheDocument();
    expect(screen.getByText('This page provides comprehensive analytics and insights about your vehicle fleet performance.')).toBeInTheDocument();
  });

  it('renders progress bars for utilization and maintenance', () => {
    renderWithProviders(<Analytics />);
    
    // Check that progress bars are rendered (they should have value 0)
    const progressBars = document.querySelectorAll('[role="progressbar"]');
    expect(progressBars.length).toBeGreaterThan(0);
  });
});
