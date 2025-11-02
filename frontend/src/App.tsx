import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { Home } from './pages/Home';
import { AllVehicles } from './pages/AllVehicles';
import { AddVehicle } from './pages/AddVehicle';
import { Analytics } from './pages/Analytics';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2196f3', // Blue
      light: '#64b5f6',
      dark: '#1976d2',
    },
    secondary: {
      main: '#00bcd4', // Teal
      light: '#4dd0e1',
      dark: '#0097a7',
    },
    background: {
      default: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', // Blue-gray gradient
      paper: 'rgba(255, 255, 255, 0.9)', // Semi-transparent white
    },
    text: {
      primary: '#2c3e50',
      secondary: '#5a6c7d',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 600,
      fontSize: '2.5rem',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: '0 4px 14px rgba(33, 150, 243, 0.3)',
          '&:hover': {
            boxShadow: '0 6px 20px rgba(33, 150, 243, 0.4)',
            transform: 'translateY(-2px)',
          },
        },
        contained: {
          background: 'linear-gradient(45deg, #2196f3 30%, #21cbf3 90%)',
          '&:hover': {
            background: 'linear-gradient(45deg, #1976d2 30%, #1cb5e0 90%)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '20px',
          fontWeight: 600,
        },
      },
    },
  },
});

function Navigation() {
  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        <Typography 
          variant="h6" 
          component="div" 
          sx={{ 
            flexGrow: 1,
            fontWeight: 700,
            background: 'linear-gradient(45deg, #2196f3 30%, #00bcd4 90%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          🚗 Vehicle Management System
        </Typography>
        <Button 
          color="primary" 
          component={Link} 
          to="/"
          sx={{ 
            mr: 2,
            '&:hover': {
              background: 'rgba(33, 150, 243, 0.1)',
            }
          }}
        >
          Home
        </Button>
        <Button 
          color="primary" 
          component={Link} 
          to="/vehicles"
          sx={{ 
            mr: 2,
            '&:hover': {
              background: 'rgba(33, 150, 243, 0.1)',
            }
          }}
        >
          All Vehicles
        </Button>
        <Button 
          color="primary" 
          component={Link} 
          to="/add-vehicle"
          sx={{ 
            mr: 2,
            '&:hover': {
              background: 'rgba(33, 150, 243, 0.1)',
            }
          }}
        >
          Add Vehicle
        </Button>
        <Button 
          color="primary" 
          component={Link} 
          to="/analytics"
          sx={{ 
            '&:hover': {
              background: 'rgba(33, 150, 243, 0.1)',
            }
          }}
        >
          Analytics
        </Button>
      </Toolbar>
    </AppBar>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          backgroundAttachment: 'fixed',
        }}
      >
        <Router>
          <Navigation />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/vehicles" element={<AllVehicles />} />
            <Route path="/add-vehicle" element={<AddVehicle />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </Router>
      </Box>
    </ThemeProvider>
  );
}

export default App;