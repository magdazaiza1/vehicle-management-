import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('should render with default props', () => {
    render(<LoadingSpinner />);
    
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should render with custom text', () => {
    render(<LoadingSpinner text="Loading vehicles..." />);
    
    expect(screen.getByText('Loading vehicles...')).toBeInTheDocument();
  });

  it('should render with custom size', () => {
    render(<LoadingSpinner size={60} />);
    
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toBeInTheDocument();
  });

  it('should not render text when not provided', () => {
    render(<LoadingSpinner />);
    
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});
