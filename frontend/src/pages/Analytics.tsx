import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Card, CardContent, Grid, LinearProgress, CircularProgress, Alert } from '@mui/material';
import { TrendingUp as TrendingUpIcon, Assessment as AssessmentIcon } from '@mui/icons-material';
import type { Vehicle, MaintenanceStats } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import { vehicleService } from '../services/vehicleService';

export const Analytics: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceStats, setMaintenanceStats] = useState<MaintenanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [vehiclesData, statsData] = await Promise.all([
          vehicleService.getAllVehicles(),
          vehicleService.getMaintenanceStats()
        ]);
        setVehicles(vehiclesData);
        setMaintenanceStats(statsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load analytics data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusCount = (status: VehicleStatus) => {
    return vehicles.filter(v => v.status === status).length;
  };

  const totalVehicles = vehicles.length;
  const availableCount = getStatusCount(VehicleStatus.AVAILABLE);
  const inUseCount = getStatusCount(VehicleStatus.IN_USE);
  const maintenanceCount = getStatusCount(VehicleStatus.MAINTENANCE);

  const utilizationPercentage = totalVehicles > 0 ? Math.round((inUseCount / totalVehicles) * 100) : 0;
  const maintenancePercentage = totalVehicles > 0 ? Math.round((maintenanceCount / totalVehicles) * 100) : 0;

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Fleet Analytics
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Fleet Utilization
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={utilizationPercentage} sx={{ mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                {utilizationPercentage}% of vehicles are currently in use ({inUseCount}/{totalVehicles})
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssessmentIcon sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Maintenance Status
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={maintenancePercentage} sx={{ mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                {maintenancePercentage}% of vehicles require maintenance ({maintenanceCount}/{totalVehicles})
              </Typography>
              {maintenanceStats && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Capacity: {maintenanceStats.currentCount}/{maintenanceStats.maxAllowed} allowed
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={3}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="primary">
                      {totalVehicles}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Vehicles
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="success.main">
                      {availableCount}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Available
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="info.main">
                      {inUseCount}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      In Use
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Box textAlign="center">
                    <Typography variant="h4" color="warning.main">
                      {maintenanceCount}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Maintenance
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Analytics Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          This page provides comprehensive analytics and insights about your vehicle fleet performance.
          {totalVehicles > 0 && (
            <> Your fleet utilization is {utilizationPercentage}% with {maintenanceCount} vehicles in maintenance.</>
          )}
        </Typography>
      </Box>
    </Container>
  );
};