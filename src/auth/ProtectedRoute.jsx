import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import authService from '../auth/authService';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = () => {
      // Check authentication using authService
      const authenticated = authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      
      if (!authenticated) {
        // Clear any stale session data
        authService.logout();
      }
    };

    checkAuth();

    // Add event listener for page visibility change
    // This helps detect when user opens new tab or returns to tab
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        checkAuth();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [location]);

  if (isAuthenticated === null) {
    // Loading state
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#f8fafc'
      }}>
        <style>
          {`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}
        </style>
        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #e2e8f0',
          borderTop: '5px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login with the attempted location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Permission hook for checking user permissions
export const usePermission = () => {
  const hasPermission = (requiredPermission) => {
    const user = authService.getCurrentUser();
    if (!user) return false;
    
    // Admins have all permissions
    if (user.isAdmin) return true;
    
    // Check if user has the required permission
    return user.permissions.some(p => p.PermissionName === requiredPermission);
  };

  const hasAnyPermission = (requiredPermissions) => {
    return requiredPermissions.some(permission => hasPermission(permission));
  };

  const getAllPermissions = () => {
    const user = authService.getCurrentUser();
    return user ? user.permissions : [];
  };

  const isAdmin = () => {
    const user = authService.getCurrentUser();
    return user ? user.isAdmin : false;
  };

  return { hasPermission, hasAnyPermission, getAllPermissions, isAdmin };
};

export default ProtectedRoute;