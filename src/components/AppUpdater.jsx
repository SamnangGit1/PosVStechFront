import React, { useEffect, useState } from 'react';
import { checkAppVersion, updateAppVersion } from '../utils/versionCheck';

export default function AppUpdater({ children }) {
  const [updating, setUpdating] = useState(false);
  const [newVersion, setNewVersion] = useState('');

  useEffect(() => {
    // Check immediately on mount
    checkVersion();

    // Then check every 30 seconds
    const interval = setInterval(() => {
      checkVersion();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const checkVersion = async () => {
    const result = await checkAppVersion();

    if (result.updateAvailable) {
      console.log('Update detected:', result);
      setNewVersion(result.newVersion);
      setUpdating(true);

      // Update version in localStorage and reload
      setTimeout(() => {
        updateAppVersion(result.newVersion);
      }, 3000);
    }
  };

  if (updating) {
    return (
      <div style={styles.overlay}>
        <div style={styles.card}>
          <div style={styles.spinner}></div>
          <h2 style={styles.title}>System Update Available</h2>
          <p style={styles.text}>Updating to version {newVersion}...</p>
          <p style={styles.subtext}>Please wait, page will reload automatically</p>
        </div>
      </div>
    );
  }

  return children;
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    backdropFilter: 'blur(5px)'
  },
  card: {
    background: 'white',
    padding: '40px',
    borderRadius: '12px',
    textAlign: 'center',
    maxWidth: '400px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '5px solid #f3f3f3',
    borderTop: '5px solid #2563eb',
    borderRadius: '50%',
    margin: '0 auto 20px',
    animation: 'spin 1s linear infinite'
  },
  title: {
    margin: '0 0 10px 0',
    color: '#1f2937',
    fontSize: '24px'
  },
  text: {
    margin: '0 0 10px 0',
    color: '#4b5563',
    fontSize: '16px'
  },
  subtext: {
    margin: 0,
    color: '#9ca3af',
    fontSize: '14px'
  }
};

// Add keyframes for spinner animation
const styleSheet = document.styleSheets[0];
const keyframes = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
styleSheet.insertRule(keyframes, styleSheet.cssRules.length);