export const checkAppVersion = async () => {
  try {
    // Add timestamp to prevent caching
    const timestamp = new Date().getTime();
    const response = await fetch(`/version.json?t=${timestamp}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch version');
    }

    const data = await response.json();
    const currentVersion = localStorage.getItem('app_version');

    console.log('Current version:', currentVersion);
    console.log('Server version:', data.version);

    // If no current version, this is first load
    if (!currentVersion) {
      localStorage.setItem('app_version', data.version);
      return { updateAvailable: false };
    }

    // Check if versions differ
    if (currentVersion !== data.version) {
      console.log('Update available! New version:', data.version);
      return { 
        updateAvailable: true, 
        newVersion: data.version,
        oldVersion: currentVersion
      };
    }

    return { updateAvailable: false };

  } catch (error) {
    console.error('Version check failed:', error);
    return { updateAvailable: false };
  }
};

export const updateAppVersion = (newVersion) => {
  localStorage.setItem('app_version', newVersion);
  
  // Clear all caches
  if ('caches' in window) {
    caches.keys().then(names => {
      names.forEach(name => caches.delete(name));
    });
  }
  
  // Force reload
  window.location.reload(true);
};