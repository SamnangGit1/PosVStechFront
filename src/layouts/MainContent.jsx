import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import SideBar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import '../App.css';

const MainContent = () => {
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`app-shell ${isDark ? 'dark' : 'light'}`}>
      <style>{`@media (max-width: 768px) { .app-sidebar { position: fixed !important; inset: 0 auto 0 0; width: 280px !important; z-index: 1000; transform: translateX(-100%); transition: transform .2s ease; } .app-sidebar.open { transform: translateX(0); box-shadow: 12px 0 30px rgba(15,23,42,.3); } .app-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,.45); z-index: 999; } }`}</style>
      {sidebarOpen && <div className="app-backdrop" onClick={() => setSidebarOpen(false)} />}
      <div className={`app-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <SideBar darkMode={isDark} />
      </div>

      <div className="app-main">
        <Header darkMode={isDark} toggleDarkMode={toggleTheme} onToggleSidebar={() => setSidebarOpen(open => !open)} />

        <main className="app-page-content">
          <Outlet context={{ darkMode: isDark }} />
        </main>
      </div>
    </div>
  );
};

export default MainContent;
