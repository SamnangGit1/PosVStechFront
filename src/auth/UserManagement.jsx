import React from 'react';
import { usePermission } from '../hooks/usePermission';
import { Navigate } from 'react-router-dom';

const UserManagement = () => {
  const { hasPermission } = usePermission();

  if (!hasPermission('ManageUsers')) {
    return (
      <div style={{
        padding: '40px',
        textAlign: 'center'
      }}>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>User Management</h1>
      {/* Your component content */}
    </div>
  );
};

export default UserManagement;