import React, { useState, useEffect, useMemo } from 'react';
import { Container, Typography, Box, Card, CardContent, Chip, List, ListItem, ListItemText, ListItemIcon, CircularProgress, Alert } from '@mui/material';
import { DirectionsCar as CarIcon, CheckCircle as AvailableIcon, Schedule as InUseIcon, Build as MaintenanceIcon, PieChart as PieChartIcon } from '@mui/icons-material';
import type { Vehicle } from '../types/vehicle.types';
import { VehicleStatus } from '../types/vehicle.types';
import { vehicleService } from '../services/vehicleService';

export const Home: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const data = await vehicleService.getAllVehicles();
        setVehicles(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load vehicles');
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  const getStatusIcon = (status: VehicleStatus) => {
    switch (status) {
      case VehicleStatus.AVAILABLE:
        return <AvailableIcon color="success" />;
      case VehicleStatus.IN_USE:
        return <InUseIcon color="info" />;
      case VehicleStatus.MAINTENANCE:
        return <MaintenanceIcon color="warning" />;
      default:
        return <CarIcon />;
    }
  };

  const getStatusColor = (status: VehicleStatus) => {
    switch (status) {
      case VehicleStatus.AVAILABLE:
        return 'success';
      case VehicleStatus.IN_USE:
        return 'info';
      case VehicleStatus.MAINTENANCE:
        return 'warning';
      default:
        return 'default';
    }
  };

  // Memoize status counts and derived values
  const { totalVehicles, availableCount, inUseCount, maintenanceCount } = useMemo(() => ({
    totalVehicles: vehicles.length,
    availableCount: vehicles.filter(v => v.status === VehicleStatus.AVAILABLE).length,
    inUseCount: vehicles.filter(v => v.status === VehicleStatus.IN_USE).length,
    maintenanceCount: vehicles.filter(v => v.status === VehicleStatus.MAINTENANCE).length,
  }), [vehicles]);

  // Memoize recent vehicles (fix state mutation by creating a copy before sorting)
  const recentVehicles = useMemo(() => {
    return [...vehicles]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [vehicles]);

  // Memoize chart data
  const chartData = useMemo(() => [
    { label: 'Available', value: availableCount, color: '#4caf50' },
    { label: 'In Use', value: inUseCount, color: '#2196f3' },
    { label: 'Maintenance', value: maintenanceCount, color: '#ff9800' }
  ], [availableCount, inUseCount, maintenanceCount]);

  // Donut Chart Component
  const DonutChart: React.FC<{ data: Array<{ label: string; value: number; color: string }> }> = ({ data }) => {
    const size = 200;
    const center = size / 2;
    const radius = 80;
    const innerRadius = 50;
    
    // Handle empty state to prevent division by zero
    if (totalVehicles === 0) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2, height: size }}>
          <Typography variant="body2" color="text.secondary">
            No vehicles to display
          </Typography>
        </Box>
      );
    }
    
    let cumulativePercentage = 0;
    
    const createArcPath = (startAngle: number, endAngle: number, innerRadius: number, outerRadius: number) => {
      const start = polarToCartesian(center, center, outerRadius, endAngle);
      const end = polarToCartesian(center, center, outerRadius, startAngle);
      const innerStart = polarToCartesian(center, center, innerRadius, endAngle);
      const innerEnd = polarToCartesian(center, center, innerRadius, startAngle);
      
      const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
      
      return [
        "M", start.x, start.y,
        "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
        "L", innerEnd.x, innerEnd.y,
        "A", innerRadius, innerRadius, 0, largeArcFlag, 1, innerStart.x, innerStart.y,
        "Z"
      ].join(" ");
    };
    
    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
      const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
      return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
      };
    };
    
    const arcs = data.map((item) => {
      const startAngle = cumulativePercentage * 360;
      const endAngle = (cumulativePercentage + item.value / totalVehicles) * 360;
      cumulativePercentage += item.value / totalVehicles;
      
      return {
        ...item,
        startAngle,
        endAngle,
        path: createArcPath(startAngle, endAngle, innerRadius, radius)
      };
    });
    
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 2 }}>
        <svg width={size} height={size}>
          {arcs.map((arc, index) => (
            <path
              key={index}
              d={arc.path}
              fill={arc.color}
              stroke="white"
              strokeWidth="2"
            />
          ))}
          <text
            x={center}
            y={center - 5}
            textAnchor="middle"
            fontSize="16"
            fontWeight="bold"
            fill="#666"
          >
            {totalVehicles}
          </text>
          <text
            x={center}
            y={center + 10}
            textAnchor="middle"
            fontSize="12"
            fill="#666"
          >
            Total
          </text>
        </svg>
      </Box>
    );
  };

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
    <Container maxWidth="lg" sx={{ mt: 4, pb: 4 }}>
      <Typography 
        variant="h4" 
        component="h1" 
        gutterBottom
        sx={{
          background: 'linear-gradient(45deg, #2196f3 30%, #00bcd4 90%)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 700,
          mb: 4,
        }}
      >
        🚗 Fleet Management Dashboard
      </Typography>
      
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3, mb: 4 }}>
        <Card 
          sx={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Total Vehicles
            </Typography>
            <Typography 
              variant="h3" 
              sx={{ 
                color: 'primary.main',
                fontWeight: 700,
                background: 'linear-gradient(45deg, #2196f3 30%, #21cbf3 90%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {totalVehicles}
            </Typography>
          </CardContent>
        </Card>
        
        <Card 
          sx={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Available
            </Typography>
            <Typography 
              variant="h3" 
              sx={{ 
                color: 'success.main',
                fontWeight: 700,
                background: 'linear-gradient(45deg, #4caf50 30%, #66bb6a 90%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {availableCount}
            </Typography>
          </CardContent>
        </Card>
        
        <Card 
          sx={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary', fontWeight: 600 }}>
              In Use
            </Typography>
            <Typography 
              variant="h3" 
              sx={{ 
                color: 'info.main',
                fontWeight: 700,
                background: 'linear-gradient(45deg, #2196f3 30%, #42a5f5 90%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {inUseCount}
            </Typography>
          </CardContent>
        </Card>
      </Box>
      
      {/* Status Summary with Donut Chart */}
      <Box sx={{ mt: 4 }}>
        <Typography 
          variant="h5" 
          gutterBottom 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1,
            fontWeight: 600,
            color: 'text.primary',
            mb: 3
          }}
        >
          <PieChartIcon sx={{ color: 'primary.main' }} />
          Status Summary
        </Typography>
        <Card 
          sx={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, alignItems: 'center' }}>
              <Box>
                <DonutChart data={chartData} />
              </Box>
              <Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, borderRadius: '12px', background: 'rgba(76, 175, 80, 0.1)' }}>
                    <Box sx={{ width: 24, height: 24, backgroundColor: '#4caf50', borderRadius: '50%', boxShadow: '0 2px 8px rgba(76, 175, 80, 0.3)' }} />
                    <Box>
                      <Typography variant="h6" sx={{ color: 'success.main', fontWeight: 600 }}>
                        {availableCount} Available
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {totalVehicles > 0 ? Math.round((availableCount / totalVehicles) * 100) : 0}% of fleet
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, borderRadius: '12px', background: 'rgba(33, 150, 243, 0.1)' }}>
                    <Box sx={{ width: 24, height: 24, backgroundColor: '#2196f3', borderRadius: '50%', boxShadow: '0 2px 8px rgba(33, 150, 243, 0.3)' }} />
                    <Box>
                      <Typography variant="h6" sx={{ color: 'info.main', fontWeight: 600 }}>
                        {inUseCount} In Use
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {totalVehicles > 0 ? Math.round((inUseCount / totalVehicles) * 100) : 0}% of fleet
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, borderRadius: '12px', background: 'rgba(255, 152, 0, 0.1)' }}>
                    <Box sx={{ width: 24, height: 24, backgroundColor: '#ff9800', borderRadius: '50%', boxShadow: '0 2px 8px rgba(255, 152, 0, 0.3)' }} />
                    <Box>
                      <Typography variant="h6" sx={{ color: 'warning.main', fontWeight: 600 }}>
                        {maintenanceCount} Maintenance
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {totalVehicles > 0 ? Math.round((maintenanceCount / totalVehicles) * 100) : 0}% of fleet
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
      
      <Box sx={{ mt: 4 }}>
        <Typography 
          variant="h5" 
          gutterBottom
          sx={{ 
            fontWeight: 600,
            color: 'text.primary',
            mb: 3
          }}
        >
          Recent Vehicle Activity
        </Typography>
        <Card 
          sx={{ 
            background: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '16px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
            }
          }}
        >
          <CardContent sx={{ p: 3 }}>
            {recentVehicles.length === 0 ? (
              <Typography 
                variant="body1" 
                color="text.secondary" 
                sx={{ 
                  textAlign: 'center', 
                  py: 4,
                  fontStyle: 'italic'
                }}
              >
                No vehicles in the fleet yet. Add your first vehicle to get started!
              </Typography>
            ) : (
              <List sx={{ p: 0 }}>
                {recentVehicles.map((vehicle, index) => (
                  <ListItem 
                    key={vehicle.id} 
                    sx={{ 
                      borderBottom: index < recentVehicles.length - 1 ? 1 : 0, 
                      borderColor: 'divider',
                      borderRadius: '8px',
                      mb: 1,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: 'rgba(33, 150, 243, 0.05)',
                        borderRadius: '8px',
                      }
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      {getStatusIcon(vehicle.status)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          {vehicle.licensePlate}
                        </Typography>
                      }
                      secondary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                          <Chip 
                            label={vehicle.status}
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            color={getStatusColor(vehicle.status) as any}
                            size="small"
                            sx={{ 
                              borderRadius: '20px',
                              fontWeight: 600,
                              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            Added: {new Date(vehicle.createdAt).toLocaleString()}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
};