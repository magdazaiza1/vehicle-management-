import React, { useState } from 'react';
import { Container, Typography, Box, Card, CardContent, TextField, Button, Grid, CircularProgress, Alert, Snackbar } from '@mui/material';
import { Save as SaveIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { vehicleService } from '../services/vehicleService';

export const AddVehicle: React.FC = () => {
  const [licensePlate, setLicensePlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
  const navigate = useNavigate();

  const validateLicensePlate = (plate: string): string | null => {
    if (!plate.trim()) {
      return 'License plate is required';
    }
    // Format: ABC-123 (3 letters, dash, 3 numbers)
    const pattern = /^[A-Z]{3}-[0-9]{3}$/i;
    if (!pattern.test(plate.trim())) {
      return 'License plate must be in format ABC-123 (e.g., ABC-123)';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licensePlate.trim()) return;

    const validationError = validateLicensePlate(licensePlate);
    if (validationError) {
      setError(validationError);
      setSnackbar({ open: true, message: validationError, severity: 'error' });
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await vehicleService.createVehicle({ licensePlate: licensePlate.trim().toUpperCase() });
      setSnackbar({ open: true, message: 'Vehicle added successfully!', severity: 'success' });
      setTimeout(() => navigate('/vehicles'), 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add vehicle';
      setError(errorMessage);
      setSnackbar({ open: true, message: errorMessage, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Add New Vehicle
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="License Plate"
                  value={licensePlate}
                  onChange={(e) => setLicensePlate(e.target.value)}
                  placeholder="e.g., ABC-123"
                  required
                  disabled={loading}
                  helperText="Enter the vehicle's license plate number (format: ABC-123)"
                />
              </Grid>
              
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
                    disabled={!licensePlate.trim() || loading}
                  >
                    {loading ? 'Adding...' : 'Add Vehicle'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/vehicles')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Vehicle Information
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Enter the license plate number for the new vehicle. The system will automatically assign it as "Available" status.
        </Typography>
      </Box>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};