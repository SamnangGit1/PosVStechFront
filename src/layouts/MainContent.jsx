import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import SideBar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';

const MainContent = () => {
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: isDark
          ? 'linear-gradient(180deg, #0b1220 0%, #111827 100%)'
          : 'linear-gradient(180deg, #f3f7fb 0%, #edf2f7 100%)',
        color: isDark ? '#e5eefb' : '#0f172a',
        transition: 'all 0.25s ease',
      }}
    >
      <style>{`@media (max-width: 768px) { .app-sidebar { position: fixed !important; inset: 0 auto 0 0; width: 280px !important; z-index: 1000; transform: translateX(-100%); transition: transform .2s ease; } .app-sidebar.open { transform: translateX(0); box-shadow: 12px 0 30px rgba(15,23,42,.3); } .app-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.45); z-index: 999; } }`}</style>
      {sidebarOpen && <div className="app-backdrop" onClick={() => setSidebarOpen(false)} />}
      <div className={`app-sidebar ${sidebarOpen ? 'open' : ''}`} style={{ width: '280px', flexShrink: 0 }}>
        <SideBar darkMode={isDark} />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header darkMode={isDark} toggleDarkMode={toggleTheme} onToggleSidebar={() => setSidebarOpen(open => !open)} />

        <div
          style={{
            flex: 1,
            overflow: 'auto',
            padding: '18px 18px 28px',
            background: isDark ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255, 255, 255, 0.4)',
          }}
        >
          <Outlet context={{ darkMode: isDark }} />
        </div>
      </div>
    </div>
  );
};

export default MainContent;
