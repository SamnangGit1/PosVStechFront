export const usePermission = () => {
  const hasPermission = (requiredPermission) => {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');
    const isAdmin = localStorage.getItem('isAdmin') === 'true';
    
    // Admins have all permissions
    if (isAdmin) return true;
    
    // Check if user has the required permission
    return permissions.some(p => (p.PermissionName || p.permissionName) === requiredPermission);
  };

  const hasAnyPermission = (requiredPermissions) => {
    return requiredPermissions.some(permission => hasPermission(permission));
  };

  const getAllPermissions = () => {
    return JSON.parse(localStorage.getItem('permissions') || '[]');
  };

  return { hasPermission, hasAnyPermission, getAllPermissions };
};