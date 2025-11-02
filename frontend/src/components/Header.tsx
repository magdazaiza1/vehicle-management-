import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
  Chip,
  IconButton,
} from '@mui/material';
import {
  Home as HomeIcon,
  DirectionsCar as CarIcon,
  Add as AddIcon,
  Analytics as AnalyticsIcon,
  Assessment as ReportIcon,
} from '@mui/icons-material';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Fleet Management',
  subtitle = 'Professional Vehicle Fleet Control System',
}) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Home', icon: <HomeIcon /> },
    { path: '/vehicles', label: 'All Vehicles', icon: <CarIcon /> },
    { path: '/add-vehicle', label: 'Add Vehicle', icon: <AddIcon /> },
    { path: '/analytics', label: 'Analytics', icon: <AnalyticsIcon /> },
  ];

  return (
    <AppBar position="static" sx={{ background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)' }}>
      <Container maxWidth="xl">
        <Toolbar>
          {/* Logo and Title */}
          <Box sx={{ display: 'flex', alignItems: 'center', mr: 4 }}>
            <IconButton sx={{ mr: 2, color: 'white' }}>
              <CarIcon />
            </IconButton>
            <Box>
              <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Box>

          {/* Status Indicators */}
          <Box sx={{ display: 'flex', gap: 2, mr: 4 }}>
            <Chip label="24/7 Monitoring" size="small" color="secondary" />
            <Chip label="GPS Tracking" size="small" color="secondary" />
            <Chip label="AI Analytics" size="small" color="secondary" />
          </Box>

          {/* Navigation */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                component={Link}
                to={item.path}
                startIcon={item.icon}
                color="inherit"
                sx={{
                  backgroundColor: isActive(item.path) ? 'rgba(255,255,255,0.2)' : 'transparent',
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
            <Button
              startIcon={<ReportIcon />}
              color="inherit"
              sx={{
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              Reports
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
