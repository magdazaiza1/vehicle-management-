import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('App Component', () => {
  it('renders the navigation bar', () => {
    render(<App />);
    
    expect(screen.getByText('Vehicle Management System')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('All Vehicles')).toBeInTheDocument();
    expect(screen.getByText('Add Vehicle')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });

  it('navigates to different pages when navigation links are clicked', async () => {
    const user = userEvent.setup();
    render(<App />);
    
    // Initially should show Home page
    expect(screen.getByText('Fleet Management Dashboard')).toBeInTheDocument();
    
    // Click on All Vehicles
    await user.click(screen.getByText('All Vehicles'));
    expect(screen.getByText('All Vehicles (0)')).toBeInTheDocument();
    
    // Click on Add Vehicle
    await user.click(screen.getByText('Add Vehicle'));
    expect(screen.getByText('Add New Vehicle')).toBeInTheDocument();
    
    // Click on Analytics
    await user.click(screen.getByText('Analytics'));
    expect(screen.getByText('Fleet Analytics')).toBeInTheDocument();
    
    // Click on Home
    await user.click(screen.getByText('Home'));
    expect(screen.getByText('Fleet Management Dashboard')).toBeInTheDocument();
  });

  it('displays the home page by default', () => {
    render(<App />);
    
    expect(screen.getByText('Fleet Management Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Total Vehicles')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('In Use')).toBeInTheDocument();
  });

  it('has proper navigation structure', () => {
    render(<App />);
    
    // Check that navigation links are properly structured
    const homeLink = screen.getByRole('link', { name: /home/i });
    const vehiclesLink = screen.getByRole('link', { name: /all vehicles/i });
    const addLink = screen.getByRole('link', { name: /add vehicle/i });
    const analyticsLink = screen.getByRole('link', { name: /analytics/i });
    
    expect(homeLink).toBeInTheDocument();
    expect(vehiclesLink).toBeInTheDocument();
    expect(addLink).toBeInTheDocument();
    expect(analyticsLink).toBeInTheDocument();
  });
});
