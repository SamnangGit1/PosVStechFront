import React, { useEffect, useMemo, useState } from 'react';
import { Shield, Search, Save, X, KeyRound, AlertTriangle, Check } from 'lucide-react';
import './UserPermissions.css';
import { useLanguage } from '../context/LanguageContext';
import ApiConstants from '../api/constand.jsx';

const API_BASE = ApiConstants.apiurl;
const modules = ['Brands', 'Categories', 'Products', 'Vendors', 'Customers', 'Staff', 'Sales', 'Purchases', 'Reports', 'Users'];
const actions = ['Read', 'Add', 'Update', 'Delete'];

export default function UserPermissionsPage() {
  const { t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const filteredUsers = useMemo(() => {
    return users.filter((user) => user.userName?.toLowerCase().includes(search.toLowerCase()));
  }, [users, search]);

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    window.setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/user`);
      if (!response.ok) throw new Error('Failed');
      const data = await response.json();
      setUsers(data || []);
      if (!selectedUserId && data?.[0]) {
        setSelectedUserId(String(data[0].userID));
      }
    } catch (error) {
      console.error(error);
      showMessage('Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async (userId) => {
    if (!userId) {
      setSelectedPermissions([]);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/UserPermission/by-user/${userId}`);
      if (!response.ok) {
        setSelectedPermissions([]);
        return;
      }

      const data = await response.json();
      const permissions = (data || []).map((p) => p.permissionName || p.PermissionName).filter(Boolean);
      setSelectedPermissions(permissions);
    } catch (error) {
      console.error(error);
      setSelectedPermissions([]);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedUserId) {
      fetchPermissions(selectedUserId);
    }
  }, [selectedUserId]);

  const togglePermission = (name) => {
    setSelectedPermissions((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const toggleModule = (moduleName) => {
    const allActions = actions.map(action => `${moduleName}.${action}`);
    setSelectedPermissions(current => {
      const hasAll = allActions.every(p => current.includes(p));
      if (hasAll) {
        return current.filter(p => !allActions.includes(p));
      } else {
        return [...new Set([...current, ...allActions])];
      }
    });
  };

  const savePermissions = async () => {
    if (!selectedUserId) {
      showMessage('Please select a user first', 'error');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_BASE}/UserPermission`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userID: Number(selectedUserId),
          permissionName: selectedPermissions
        })
      });

      if (!response.ok) {
        const result = await response.text();
        throw new Error(result || 'Failed to save permissions');
      }

      showMessage('Permissions saved successfully!', 'success');
    } catch (error) {
      console.error(error);
      showMessage(error.message || 'Failed to save permissions', 'error');
    } finally {
      setSaving(false);
    }
  };

  const selectedUser = users.find((user) => String(user.userID) === String(selectedUserId));

  return (
    <div className="user-perm-page">
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        
        <div className="user-perm-header">
          <div className="user-perm-header-icon">
            <Shield size={24} color="#2563eb" />
          </div>
          <div>
            <h1 className="user-perm-title">Security & Access Control</h1>
            <p className="user-perm-subtitle">Manage system access, roles, and granular permissions for all users.</p>
          </div>
        </div>

        {message.text && (
          <div style={{
            padding: '1rem',
            borderRadius: '0.75rem',
            marginBottom: '1.5rem',
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#166534' : '#991b1b',
            border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {message.type === 'error' && <AlertTriangle size={18} />}
            {message.text}
          </div>
        )}

        <div className="user-perm-layout">
          {/* Sidebar */}
          <div className="user-perm-sidebar">
            <div className="user-perm-search">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
              />
            </div>

            <div className="user-perm-list">
              {loading ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748b' }}>Loading users...</div>
              ) : filteredUsers.length ? (
                filteredUsers.map((user) => {
                  const isActive = selectedUserId === String(user.userID);
                  return (
                    <button
                      key={user.userID}
                      className={`user-perm-item ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedUserId(String(user.userID))}
                    >
                      <div>
                        <div className="user-perm-item-name">{user.userName}</div>
                        <div className="user-perm-item-role">{user.isAdmin ? 'Administrator' : 'Cashier'}</div>
                      </div>
                      <span className={`user-perm-badge ${user.isAdmin ? 'badge-admin' : 'badge-cashier'}`}>
                        {user.isAdmin ? 'Admin' : 'Cash'}
                      </span>
                    </button>
                  );
                })
              ) : (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748b' }}>No users found.</div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="user-perm-main">
            {selectedUser ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {t.selectedUser}
                    </span>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0.25rem 0 0 0', color: '#0f172a' }}>
                      {selectedUser.userName}
                    </h2>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                    <KeyRound size={16} color="#64748b" />
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>
                      Role: <span style={{ color: selectedUser.isAdmin ? '#92400e' : '#0f766e' }}>{selectedUser.isAdmin ? 'Admin' : 'Cashier'}</span>
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem 0' }}>{t.grantedPermissions}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>Select the modules this user is allowed to access.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                  {modules.map((moduleName) => {
                    const moduleActions = actions.map(action => `${moduleName}.${action}`);
                    const allSelected = moduleActions.every(action => selectedPermissions.includes(action));
                    
                    return (
                      <div key={moduleName} style={{ border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '1rem', background: '#fff' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem' }}>
                          <input 
                            type="checkbox" 
                            id={`mod-${moduleName}`}
                            checked={allSelected}
                            onChange={() => toggleModule(moduleName)}
                            style={{ width: '1rem', height: '1rem', cursor: 'pointer' }}
                          />
                          <label htmlFor={`mod-${moduleName}`} style={{ fontWeight: 700, margin: 0, cursor: 'pointer', color: '#0f172a' }}>
                            {moduleName}
                          </label>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {actions.map((action) => {
                            const permName = `${moduleName}.${action}`;
                            const isSelected = selectedPermissions.includes(permName);
                            return (
                              <button
                                key={permName}
                                type="button"
                                onClick={() => togglePermission(permName)}
                                style={{
                                  padding: '0.25rem 0.75rem',
                                  fontSize: '0.75rem',
                                  fontWeight: 600,
                                  borderRadius: '0.5rem',
                                  border: `1px solid ${isSelected ? '#3b82f6' : '#cbd5e1'}`,
                                  background: isSelected ? '#eff6ff' : '#fff',
                                  color: isSelected ? '#1d4ed8' : '#64748b',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.25rem',
                                  transition: 'all 0.15s'
                                }}
                              >
                                {isSelected && <Check size={12} />}
                                {action}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
                  <button
                    type="button"
                    className="user-perm-btn-secondary"
                    onClick={() => setSelectedPermissions([])}
                  >
                    <X size={18} />
                    {t.clearAll}
                  </button>
                  <button
                    type="button"
                    className="user-perm-btn-primary"
                    onClick={savePermissions}
                    disabled={saving}
                  >
                    <Save size={18} />
                    {saving ? `${t.save}...` : t.savePermissions}
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', textAlign: 'center' }}>
                <Shield size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#475569', margin: '0 0 0.5rem 0' }}>No User Selected</h3>
                <p style={{ color: '#94a3b8', margin: 0 }}>Please select a user from the sidebar to manage their permissions.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
