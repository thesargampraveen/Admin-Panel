import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, Toolbar, CircularProgress, Typography } from '@mui/material';

// Components
import Login from './components/Login/Login';
import Register from './components/Register/Register';
import ProductList from './components/ProductList/ProductList';
import ProductForm from './components/ProductForm/ProductForm';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Sidebar, { drawerWidth } from './components/Layout/Sidebar';

// Firebase
import { onAuthStateChangedListener } from './firebase/auth';

function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedListener((authUser) => {
      setUser(authUser);
      setAuthChecked(true);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    const { logout } = await import('./firebase/auth');
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!authChecked) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Router>
      <Box sx={{ display: 'flex' }}>
        {!user ? (
          // Public routes (Login/Register) - full page without sidebar
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <>
            {/* Protected routes with sidebar */}
            <Sidebar onLogout={handleLogout} />
            <Box
              component="main"
              sx={{
                flexGrow: 1,
                p: 3,
                width: { sm: `calc(100% - ${drawerWidth}px)` },
                backgroundColor: '#f5f5f5',
                minHeight: '100vh'
              }}
            >
              <Toolbar /> {/* Spacer for fixed AppBar if needed */}
              <Routes>
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <ProductList />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/add"
                  element={
                    <ProtectedRoute>
                      <ProductForm />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/edit/:id"
                  element={
                    <ProtectedRoute>
                      <ProductForm />
                    </ProtectedRoute>
                  }
                />

                {/* Placeholder routes for sidebar menu */}
                <Route
                  path="/categories"
                  element={
                    <ProtectedRoute>
                      <Box>
                        <Typography variant="h4" gutterBottom>
                          Categories
                        </Typography>
                        <Typography color="text.secondary">
                          Category management coming soon...
                        </Typography>
                      </Box>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/images"
                  element={
                    <ProtectedRoute>
                      <Box>
                        <Typography variant="h4" gutterBottom>
                          Manage Images
                        </Typography>
                        <Typography color="text.secondary">
                          Image management coming soon...
                        </Typography>
                      </Box>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/pricing"
                  element={
                    <ProtectedRoute>
                      <Box>
                        <Typography variant="h4" gutterBottom>
                          Pricing
                        </Typography>
                        <Typography color="text.secondary">
                          Pricing management coming soon...
                        </Typography>
                      </Box>
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Box>
          </>
        )}
      </Box>
    </Router>
  );
}

export default App;
