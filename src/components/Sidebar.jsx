import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Tag, Folder, Users, Package, TrendingUp,
  ShoppingCart, ShoppingBag, UserCheck, User,
  Database, Settings, LogOut, BarChart2
} from 'lucide-react';
import logo from '../assets/vstech.png';
import authService from '../auth/authService';
import { useLanguage } from '../context/LanguageContext';

const sidebarStyles = `
  .sidebar-container {
    position: sticky;
    top: 0;
    height: 100vh;
    width: 100%;
    padding: 18px 14px 20px;
    background: linear-gradient(180deg, rgba(15,23,42,0.98) 0%, rgba(15,23,42,0.94) 100%);
    border-right: 1px solid rgba(148,163,184,0.12);
    backdrop-filter: blur(18px);
    box-shadow: inset -1px 0 0 rgba(148,163,184,0.08);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .sidebar-header {
    padding: 8px 10px 16px;
    margin-bottom: 16px;
    border-bottom: 1px solid rgba(148,163,184,0.12);
  }

  .sidebar-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 64px;
  }

  .logo-icon {
    width: 46px;
    height: 46px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14px;
    background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
    box-shadow: 0 12px 28px rgba(59,130,246,0.25);
    overflow: hidden;
    flex-shrink: 0;
  }

  .logo-icon img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .logo-text {
    min-width: 0;
  }

  .logo-text h5 {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 800;
    color: #f8fbff;
    letter-spacing: 0.02em;
  }

  .logo-text p {
    margin: 3px 0 0;
    color: #9bb0d0;
    font-size: 0.7rem;
    line-height: 1.2;
  }

  .sidebar-content {
    flex: 1;
    overflow-y: auto;
    padding-right: 2px;
  }

  .sidebar-content::-webkit-scrollbar {
    width: 6px;
  }

  .sidebar-content::-webkit-scrollbar-thumb {
    background: rgba(148,163,184,0.24);
    border-radius: 999px;
  }

  .menu-section-title {
    margin: 18px 10px 10px;
    padding: 0 8px;
    color: #7d93b5;
    font-size: 0.7rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    font-weight: 700;
  }

  .sidebar-nav-link {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 4px 8px;
    padding: 11px 12px;
    border-radius: 12px;
    color: #dbe8ff;
    text-decoration: none;
    transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease, color 0.18s ease;
    font-weight: 600;
    font-size: 0.95rem;
    background: transparent;
    border: 1px solid transparent;
  }

  .sidebar-nav-link:hover {
    background: rgba(96, 165, 250, 0.08);
    border-color: rgba(96,165,250,0.18);
    transform: translateX(2px);
    color: #ffffff;
  }

  .sidebar-nav-link.active {
    background: linear-gradient(135deg, rgba(59,130,246,0.22), rgba(139,92,246,0.22));
    border-color: rgba(96,165,250,0.34);
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 24px rgba(59,130,246,0.18);
    color: #ffffff;
  }

  .nav-icon {
    width: 18px;
    height: 18px;
    opacity: 0.96;
  }

  .sidebar-footer {
    padding-top: 14px;
    margin-top: 10px;
    border-top: 1px solid rgba(148,163,184,0.12);
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .system-version-panel {
    margin: 0 10px 4px;
    padding: 10px 14px;
    border-radius: 12px;
    background: rgba(15, 23, 42, 0.4);
    border: 1px solid rgba(148, 163, 184, 0.15);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .system-version-panel span {
    font-size: 0.75rem;
    color: #94a3b8;
    font-weight: 600;
  }

  .system-version-panel .version-badge {
    padding: 2px 8px;
    border-radius: 6px;
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
  }

  .sidebar-logout-btn {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 2px 8px;
    padding: 11px 12px;
    border-radius: 12px;
    color: #f87171;
    font-weight: 600;
    font-size: 0.95rem;
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    width: calc(100% - 16px);
    text-align: left;
    transition: all 0.18s ease;
  }

  .sidebar-logout-btn:hover {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.25);
    color: #fca5a5;
    transform: translateX(2px);
  }
`;

if (typeof document !== 'undefined') {
  const existingStyle = document.getElementById('sidebar-styles');
  if (!existingStyle) {
    const styleTag = document.createElement('style');
    styleTag.id = 'sidebar-styles';
    styleTag.textContent = sidebarStyles;
    document.head.appendChild(styleTag);
  }
}

const SideBar = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar-container">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <img src={logo} alt="VSTech Logo" />
          </div>
          <div className="logo-text">
            <h5>Vstechpos</h5>
            <p>{t.managementSystem}</p>
            <p>by Mr. Samnang</p>
          </div>
        </div>
      </div>

      <div className="sidebar-content">
        <div>
          <div className="menu-section-title">{t.mainMenu}</div>

          <NavLink to="/MainContent/Dashboard" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
            <Home className="nav-icon" size={18} />
            <span>{t.dashboard}</span>
          </NavLink>

          {authService.hasPermission('Brands') && (
            <NavLink to="/MainContent/Brands" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
              <Tag className="nav-icon" size={18} />
              <span>{t.brands}</span>
            </NavLink>
          )}

          {authService.hasPermission('Categories') && (
            <NavLink to="/MainContent/Categories" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
              <Folder className="nav-icon" size={18} />
              <span>{t.categories}</span>
            </NavLink>
          )}

          {authService.hasPermission('Customers') && (
            <NavLink to="/MainContent/Customers" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
              <Users className="nav-icon" size={18} />
              <span>{t.customers}</span>
            </NavLink>
          )}

          {authService.hasPermission('Products') && (
            <>
              <NavLink to="/MainContent/Products" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <Package className="nav-icon" size={18} />
                <span>{t.products}</span>
              </NavLink>

              <NavLink to="/MainContent/Promotions" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <TrendingUp className="nav-icon" size={18} />
                <span>{t.promotions}</span>
              </NavLink>
            </>
          )}
        </div>

        {(authService.hasPermission('Sales') || authService.hasPermission('Purchases')) && (
          <div>
            <div className="menu-section-title">{t.sales}</div>

            {authService.hasPermission('Sales') && (
              <NavLink to="/MainContent/Transaction" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <ShoppingCart className="nav-icon" size={18} />
                <span>{t.sales}</span>
              </NavLink>
            )}

            {authService.hasPermission('Purchases') && (
              <NavLink to="/MainContent/Purchase" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <ShoppingBag className="nav-icon" size={18} />
                <span>{t.purchases}</span>
              </NavLink>
            )}
          </div>
        )}

        {(authService.hasPermission('Staff') || authService.hasPermission('Users') || authService.hasPermission('Vendors') || authService.hasPermission('Reports')) && (
          <div>
            <div className="menu-section-title">{t.system}</div>

            {authService.hasPermission('Staff') && (
              <NavLink to="/MainContent/Staff" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <UserCheck className="nav-icon" size={18} />
                <span>{t.staffs}</span>
              </NavLink>
            )}

            {authService.hasPermission('Users') && (
              <NavLink to="/MainContent/Users" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <User className="nav-icon" size={18} />
                <span>{t.users}</span>
              </NavLink>
            )}

            {authService.hasPermission('Vendors') && (
              <NavLink to="/MainContent/Vendors" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <Database className="nav-icon" size={18} />
                <span>{t.vendors}</span>
              </NavLink>
            )}

            {authService.hasPermission('Reports') && (
              <NavLink to="/MainContent/Reports" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
                <BarChart2 className="nav-icon" size={18} />
                <span>{t.reports}</span>
              </NavLink>
            )}
          </div>
        )}

        <div className="sidebar-footer">
          <div>
            <div className="menu-section-title">{t.settings}</div>

            <NavLink to="/MainContent/Settings" className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}>
              <Settings className="nav-icon" size={18} />
              <span>{t.settings}</span>
            </NavLink>

            <button className="sidebar-logout-btn" onClick={handleLogout}>
              <LogOut className="nav-icon" size={18} />
              <span>{t.logout}</span>
            </button>
          </div>

          <div className="system-version-panel">
            <span>{t.systemVersion}</span>
            <span className="version-badge">v3.5.1</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SideBar;
