// src/auth/authService.js
const authService = {
  // Session storage key prefix
  SESSION_PREFIX: 'app_session_',
  
  // Generate a unique session ID
  generateSessionId: () => {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Login user and create session
  login: (userData) => {
    // Clear any existing session first
    authService.logout();
    
    // Generate new session ID
    const sessionId = authService.generateSessionId();
    
    // Store user data with session
    sessionStorage.setItem(`${authService.SESSION_PREFIX}token`, userData.token);
    sessionStorage.setItem(`${authService.SESSION_PREFIX}username`, userData.username);
    sessionStorage.setItem(`${authService.SESSION_PREFIX}userID`, userData.userID);
    sessionStorage.setItem(`${authService.SESSION_PREFIX}isAdmin`, userData.isAdmin);
    sessionStorage.setItem(`${authService.SESSION_PREFIX}profile`, userData.profile || '');
    sessionStorage.setItem(`${authService.SESSION_PREFIX}sessionId`, sessionId);
    sessionStorage.setItem(`${authService.SESSION_PREFIX}loginTime`, new Date().getTime().toString());
    
    // Store permissions if available
    if (userData.permissions) {
      sessionStorage.setItem(`${authService.SESSION_PREFIX}permissions`, JSON.stringify(userData.permissions));
    }
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = sessionStorage.getItem(`${authService.SESSION_PREFIX}token`);
    const sessionId = sessionStorage.getItem(`${authService.SESSION_PREFIX}sessionId`);
    const loginTime = sessionStorage.getItem(`${authService.SESSION_PREFIX}loginTime`);
    
    // Must have token and session ID
    if (!token || !sessionId || !loginTime) {
      return false;
    }
    
    // Check session timeout (optional - set to 8 hours for example)
    const currentTime = new Date().getTime();
    const sessionAge = currentTime - parseInt(loginTime);
    const sessionTimeout = 8 * 60 * 60 * 1000; // 8 hours
    
    if (sessionAge > sessionTimeout) {
      authService.logout();
      return false;
    }
    
    return true;
  },

  // Get current user data
  getCurrentUser: () => {
    if (!authService.isAuthenticated()) {
      return null;
    }
    
    return {
      username: sessionStorage.getItem(`${authService.SESSION_PREFIX}username`),
      userID: sessionStorage.getItem(`${authService.SESSION_PREFIX}userID`),
      isAdmin: sessionStorage.getItem(`${authService.SESSION_PREFIX}isAdmin`) === 'true',
      profile: sessionStorage.getItem(`${authService.SESSION_PREFIX}profile`),
      permissions: JSON.parse(sessionStorage.getItem(`${authService.SESSION_PREFIX}permissions`) || '[]')
    };
  },

  // Get user display role
  getUserRole: () => {
    const user = authService.getCurrentUser();
    if (!user) return '';
    return user.isAdmin ? 'Administrator' : 'Staff';
  },

  // Logout user and clear session
  logout: () => {
    // Clear all session storage with our prefix
    Object.keys(sessionStorage).forEach(key => {
      if (key.startsWith(authService.SESSION_PREFIX)) {
        sessionStorage.removeItem(key);
      }
    });
    
    // Also clear localStorage to remove any old data
    localStorage.clear();
  },

  // Get auth header for API calls
  getAuthHeader: () => {
    const token = sessionStorage.getItem(`${authService.SESSION_PREFIX}token`);
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  },

  // Update user permissions
  updatePermissions: (permissions) => {
    sessionStorage.setItem(`${authService.SESSION_PREFIX}permissions`, JSON.stringify(permissions));
  },

  // Check if user has permission for a specific module
  hasPermission: (moduleName) => {
    const user = authService.getCurrentUser();
    if (!user) return false;
    if (user.isAdmin) return true; // Administrator has full access
    if (!user.permissions || !Array.isArray(user.permissions)) return false;
    
    // Check if the user has any permission for this module
    return user.permissions.some(p => {
        const pName = typeof p === 'string' ? p : (p.permissionName || p.PermissionName);
        return pName && pName.startsWith(`${moduleName}.`);
    });
  }
};

export default authService;