import React, { useState, useEffect } from 'react';
import { Menu, Bell, Search, Sun, Moon, LogOut, User as UserIcon, LogIn, AlertTriangle, CircleOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import authService from '../auth/authService';
import ApiConstants from '../api/constand.jsx';
import { useLanguage } from '../context/LanguageContext';

const READ_NOTIFICATION_IDS_KEY = 'minipos.readNotificationIds';

const Header = ({ darkMode, toggleDarkMode, onToggleSidebar }) => {
  const [user, setUser] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(READ_NOTIFICATION_IDS_KEY) || '[]');
      return Array.isArray(saved) ? saved.map(String) : [];
    } catch {
      return [];
    }
  });
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(ApiConstants.getFullUrl('/api/Notification'), { headers: authService.getAuthHeader() });
        if (res.ok) setNotifications(await res.json());
      } catch { /* Keep the header usable when the API is unavailable. */ }
    };
    load(); const timer = setInterval(load, 60000); return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  const getInitials = (username) => {
    if (!username) return 'U';
    return username.substring(0, 2).toUpperCase();
  };

  const getProfileImageUrl = (profile) => {
    if (!profile || profile === 'userDefault.png') {
      return null;
    }
    return ApiConstants.getImageUrl(profile);
  };

  const unreadNotifications = notifications.filter(item => !readNotificationIds.includes(String(item.id)));
  const unreadLoginCount = unreadNotifications.filter(item => item.type === 'login').length;
  const unreadStockCount = unreadNotifications.filter(item => item.type === 'out' || item.type === 'low').length;

  const markNotificationsAsRead = () => {
    setReadNotificationIds(previousIds => {
      const updatedIds = [...new Set([...previousIds, ...notifications.map(item => String(item.id))])].slice(-250);
      localStorage.setItem(READ_NOTIFICATION_IDS_KEY, JSON.stringify(updatedIds));
      return updatedIds;
    });
  };

  const toggleNotifications = () => {
    const willOpen = !showNotifications;
    setShowNotifications(willOpen);
    if (willOpen) markNotificationsAsRead();
  };

  return (
    <>
      <style>
        {`
          .header-top {
            background: white;
            padding: 16px 24px;
            border-bottom: 1px solid #e2e8f0;
            position: sticky;
            top: 0;
            z-index: 100;
          }
          
          .header-top.dark {
            background: #1e293b;
            border-bottom-color: #334155;
          }
          
          .header-btn {
            background: none;
            border: none;
            color: #64748b;
            padding: 8px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .header-btn:hover {
            background: #f1f5f9;
            color: #0f172a;
          }
          
          .header-btn.dark:hover {
            background: #334155;
            color: #e2e8f0;
          }
          
          .search-input {
            width: 100%;
            padding: 10px 12px 10px 40px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            font-size: 14px;
            outline: none;
            transition: all 0.2s;
          }
          
          .search-input:focus {
            border-color: #3b82f6;
          }
          
          .search-input.dark {
            background: #334155;
            border-color: #475569;
            color: #e2e8f0;
          }
          
          .header-actions {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          
          .user-menu {
            position: relative;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 8px 12px;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.2s;
          }
          
          .user-menu:hover {
            background: #f1f5f9;
          }
          
          .user-menu.dark:hover {
            background: #334155;
          }
          
          .user-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #3b82f6, #8b5cf6);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 600;
            font-size: 14px;
            overflow: hidden;
          }

          .user-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          
          .user-info {
            display: flex;
            flex-direction: column;
          }

          .user-dropdown {
            position: absolute;
            top: calc(100% + 8px);
            right: 0;
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            min-width: 200px;
            z-index: 1000;
          }

          .user-dropdown.dark {
            background: #1e293b;
            border-color: #334155;
          }

          .dropdown-item {
            padding: 12px 16px;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
            background: none;
            width: 100%;
            text-align: left;
            color: #1e293b;
            font-size: 14px;
          }

          .dropdown-item.dark {
            color: #e2e8f0;
          }

          .dropdown-item:hover {
            background: #f1f5f9;
          }

          .dropdown-item.dark:hover {
            background: #334155;
          }

          .dropdown-item.logout {
            color: #dc2626;
            border-top: 1px solid #e2e8f0;
          }

          .dropdown-item.logout.dark {
            border-top-color: #334155;
          }
          
          .mobile-menu-btn {
            display: none;
          }
          
          @media (max-width: 768px) {
            .mobile-menu-btn {
              display: flex;
            }
            
            .search-input {
              max-width: 200px;
            }
            
            .user-info {
              display: none;
            }
          }
        `}
      </style>

      <div className={`header-top ${darkMode ? 'dark' : ''}`}>
        <div className="d-flex align-items-center justify-content-between">
          {/* Left Side - Search */}
          <div className="d-flex align-items-center gap-3 flex-grow-1">
            <button
              className="mobile-menu-btn header-btn"
              onClick={onToggleSidebar}
            >
              <Menu size={20} />
            </button>

            <div className="position-relative flex-grow-1" style={{ maxWidth: '400px' }}>
              <Search
                size={18}
                className="position-absolute"
                style={{
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8'
                }}
              />
              <input
                type="text"
                placeholder={t.search}
                className={`search-input ${darkMode ? 'dark' : ''}`}
              />
            </div>
          </div>

          {/* Right Side - Actions */}
          <div className="header-actions">
            <button
              className={`header-btn ${darkMode ? 'dark' : ''}`}
              onClick={() => setLanguage(language === 'en' ? 'km' : 'en')}
              title={t.language}
              style={{ fontWeight: 700, fontSize: 12, minWidth: 54 }}
            >
              {language === 'en' ? 'ខ្មែរ' : 'EN'}
            </button>
            {/* Dark Mode Toggle */}
            <button
              className={`header-btn theme-toggle ${darkMode ? 'dark' : ''}`}
              onClick={toggleDarkMode}
              type="button"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={darkMode}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Notifications */}
            <div style={{ position: 'relative' }}>
            <button className={`header-btn position-relative ${darkMode ? 'dark' : ''}`} onClick={toggleNotifications} aria-label="Notifications">
              <Bell size={20} />
              {unreadNotifications.length > 0 && <span
                className="position-absolute badge rounded-pill bg-danger"
                style={{
                  top: '4px',
                  right: '4px',
                  fontSize: '10px',
                  padding: '2px 5px'
                }}
              >
                {unreadNotifications.length > 99 ? '99+' : unreadNotifications.length}
              </span>}
            </button>
            {showNotifications && (() => {
              const loginItems = notifications.filter(n => n.type === 'login');
              const stockItems = notifications.filter(n => n.type === 'out' || n.type === 'low');
              return (
                <div className={`user-dropdown ${darkMode ? 'dark' : ''}`} style={{ width: 340, maxHeight: 500, overflowY: 'auto', padding: 0 }}>
                  <div style={{ fontWeight: 700, padding: '10px 14px', borderBottom: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Notifications</span>
                    {unreadNotifications.length > 0 && <span style={{ fontSize: 11, background: '#3b82f6', color: '#fff', borderRadius: 99, padding: '1px 7px' }}>{unreadNotifications.length}</span>}
                  </div>

                  {/* ── Security Alerts ── */}
                  <div style={{ padding: '8px 14px 4px', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#2563eb', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
                    🔐 Security Alerts
                    {unreadLoginCount > 0 && <span style={{ background: '#2563eb', color: '#fff', borderRadius: 99, padding: '1px 6px', fontSize: 10 }}>{unreadLoginCount}</span>}
                  </div>
                  {loginItems.length === 0
                    ? <div style={{ padding: '6px 14px 10px', color: '#94a3b8', fontSize: 12 }}>No login alerts.</div>
                    : loginItems.map(item => (
                      <div key={item.id} style={{ display: 'flex', gap: 10, padding: '9px 14px', borderTop: `1px solid ${darkMode ? '#334155' : '#f1f5f9'}`, alignItems: 'flex-start' }}>
                        <LogIn size={16} color="#2563eb" style={{ marginTop: 2, flexShrink: 0 }} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: darkMode ? '#e2e8f0' : '#0f172a' }}>{item.title}</div>
                          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{item.detail}</div>
                        </div>
                      </div>
                    ))
                  }

                  {/* ── Stock Alerts ── */}
                  <div style={{ padding: '8px 14px 4px', fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#d97706', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6, borderTop: `2px solid ${darkMode ? '#334155' : '#e2e8f0'}`, marginTop: 4 }}>
                    📦 Stock Alerts
                    {unreadStockCount > 0 && <span style={{ background: '#d97706', color: '#fff', borderRadius: 99, padding: '1px 6px', fontSize: 10 }}>{unreadStockCount}</span>}
                  </div>
                  {stockItems.length === 0
                    ? <div style={{ padding: '6px 14px 10px', color: '#94a3b8', fontSize: 12 }}>No stock alerts.</div>
                    : stockItems.map(item => {
                        const Icon = item.type === 'out' ? CircleOff : AlertTriangle;
                        const color = item.type === 'out' ? '#dc2626' : '#d97706';
                        return (
                          <div key={item.id} style={{ display: 'flex', gap: 10, padding: '9px 14px', borderTop: `1px solid ${darkMode ? '#334155' : '#f1f5f9'}`, alignItems: 'flex-start' }}>
                            <Icon size={16} color={color} style={{ marginTop: 2, flexShrink: 0 }} />
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600, color: darkMode ? '#e2e8f0' : '#0f172a' }}>{item.title}</div>
                              <div style={{ fontSize: 11, color, marginTop: 2, fontWeight: 500 }}>{item.detail}</div>
                            </div>
                          </div>
                        );
                      })
                  }
                </div>
              );
            })()}
            </div>

            {/* User Menu */}
            <div className={`user-menu ${darkMode ? 'dark' : ''}`} onClick={() => setShowUserMenu(!showUserMenu)}>
              <div className="user-avatar">
                {getProfileImageUrl(user?.profile) ? (
                  <img src={getProfileImageUrl(user?.profile)} alt="Profile" />
                ) : (
                  getInitials(user?.username)
                )}
              </div>
              <div className="user-info">
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: darkMode ? '#e2e8f0' : '#0f172a'
                }}>
                  {user?.username || 'User'}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  {user?.isAdmin ? 'Administrator' : 'Staff'}
                </div>
              </div>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className={`user-dropdown ${darkMode ? 'dark' : ''}`}>
                  <button className={`dropdown-item ${darkMode ? 'dark' : ''}`}>
                    <UserIcon size={18} />
                    <span>{t.profile}</span>
                  </button>
                  <button
                    className={`dropdown-item logout ${darkMode ? 'dark' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLogout();
                    }}
                  >
                    <LogOut size={18} />
                    <span>{t.logout}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </>
  );
};

export default Header;
