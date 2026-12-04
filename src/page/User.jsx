import React, { useEffect, useMemo, useState } from 'react';
import { UserPlus, Edit2, Trash2, Save, X, Eye, EyeOff, Shield, Search, KeyRound, Check } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import CryptoJS from 'crypto-js';
import ApiConstants from '../api/constand.jsx';

const API = ApiConstants.apiurl;
const SECRET = 'secret-key';
const modules = ['Brands', 'Categories', 'Products', 'Vendors', 'Customers', 'Staff', 'Sales', 'Purchases', 'Reports', 'Users'];
const actions = ['Read', 'Add', 'Update', 'Delete'];
const blank = () => ({ userID: 0, staffID: '', userName: '', password: '', isAdmin: false, profileFile: null });

export default function UserManagement() {
  const { darkMode } = useOutletContext();
  const { t } = useLanguage();

  const [users, setUsers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState(blank());
  const [permissions, setPermissions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const notify = (text, type = 'success') => {
    setMessage({ text, type });
    window.setTimeout(() => setMessage(null), 3500);
  };

  const loadUsers = async () => {
    try { const r = await fetch(`${API}/User`); setUsers(r.ok ? await r.json() : []); }
    catch { notify('Could not load users', 'error'); }
  };

  useEffect(() => {
    loadUsers();
    fetch(`${API}/Staff`).then(r => r.ok ? r.json() : []).then(setStaff).catch(() => setStaff([]));
  }, []);

  const filtered = useMemo(() => users.filter(u => u.userName?.toLowerCase().includes(search.toLowerCase())), [users, search]);

  const openNew = () => { setForm(blank()); setPermissions([]); setShowPassword(false); setShowForm(true); };

  const openEdit = async (user) => {
    setForm({ userID: user.userID, staffID: user.userID, userName: user.userName || '', password: user.password || '', isAdmin: !!user.isAdmin, profileFile: null });
    setShowPassword(false);
    setShowForm(true);
    try {
      const r = await fetch(`${API}/UserPermission/by-user/${user.userID}`);
      const data = r.ok ? await r.json() : [];
      setPermissions(data.map(p => p.permissionName || p.PermissionName).filter(Boolean));
    } catch { setPermissions([]); }
  };

  const toggle = p => setPermissions(current => current.includes(p) ? current.filter(x => x !== p) : [...current, p]);
  const toggleModule = module => {
    const all = actions.map(a => `${module}.${a}`);
    setPermissions(current => all.every(p => current.includes(p)) ? current.filter(p => !all.includes(p)) : [...new Set([...current, ...all])]);
  };

  const submit = async event => {
    event.preventDefault();
    if (!form.staffID) return notify('Select a staff member', 'error');
    if (form.userName.trim().length < 3 || !form.password) return notify('Username needs 3 characters and password is required', 'error');
    setSaving(true);
    try {
      const body = new FormData(), editing = !!form.userID;
      body.append('StaffID', form.staffID);
      body.append('UserName', CryptoJS.AES.encrypt(form.userName.trim(), SECRET).toString());
      body.append('Password', CryptoJS.AES.encrypt(form.password, SECRET).toString());
      body.append('IsAdmin', String(form.isAdmin));
      if (form.profileFile) body.append('ProfileFile', form.profileFile);
      const r = await fetch(editing ? `${API}/User/${form.userID}` : `${API}/User/WebUser-register`, { method: editing ? 'PUT' : 'POST', body });
      const result = await r.json();
      if (!r.ok) throw new Error(result.message || 'Could not save user');
      const userID = editing ? form.userID : result.userID;
      const pr = await fetch(`${API}/UserPermission`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userID: Number(userID), permissionName: form.isAdmin ? [] : permissions }) });
      if (!pr.ok) throw new Error('User saved, but permissions could not be saved');
      notify(editing ? 'User updated successfully' : 'User created successfully');
      setShowForm(false);
      await loadUsers();
    } catch (error) { notify(error.message || 'Could not save user', 'error'); }
    finally { setSaving(false); }
  };

  const remove = async id => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      const r = await fetch(`${API}/User/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error();
      notify('User deleted');
      loadUsers();
    } catch { notify('Could not delete user', 'error'); }
  };

  // ── Theme tokens ──────────────────────────────────────────────────────────
  const bg    = darkMode ? '#0f172a' : '#f1f5f9';
  const surf  = darkMode ? '#1e293b' : '#ffffff';
  const card  = darkMode ? '#1e293b' : '#ffffff';
  const bdr   = darkMode ? '#334155' : '#e2e8f0';
  const txt   = darkMode ? '#f8fafc' : '#0f172a';
  const muted = darkMode ? '#94a3b8' : '#64748b';
  const inp   = darkMode ? '#0f172a' : '#f8fafc';
  const accent = '#3b82f6';

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: 10, fontSize: 14,
    border: `1.5px solid ${bdr}`, background: inp, color: txt, outline: 'none',
    transition: 'border-color 0.15s',
  };
  const labelStyle = { display: 'block', fontSize: 11, fontWeight: 700, color: muted, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.06em' };
  const cardStyle  = { background: card, border: `1.5px solid ${bdr}`, borderRadius: 14, boxShadow: darkMode ? '0 4px 24px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.06)' };

  return (
    <div style={{ background: bg, minHeight: '100vh', padding: '2rem 1.5rem', fontFamily: "'Outfit', sans-serif", color: txt }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: txt, margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Shield size={28} color={accent} /> {t.users} & Permissions
            </h1>
            <p style={{ color: muted, margin: 0, fontSize: 14 }}>Create staff-linked accounts and set each user's access in one place.</p>
          </div>
          <button onClick={openNew} style={{ background: darkMode ? '#1e3a5f' : '#0f172a', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <UserPlus size={18} /> {t.createUserAccount}
          </button>
        </div>

        {/* Alert */}
        {message && (
          <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 20, fontWeight: 600, fontSize: 14, background: message.type === 'success' ? (darkMode ? '#14532d' : '#dcfce7') : (darkMode ? '#450a0a' : '#fee2e2'), color: message.type === 'success' ? (darkMode ? '#86efac' : '#166534') : (darkMode ? '#fca5a5' : '#991b1b'), border: `1px solid ${message.type === 'success' ? (darkMode ? '#166534' : '#bbf7d0') : (darkMode ? '#7f1d1d' : '#fecaca')}` }}>
            {message.text}
          </div>
        )}

        {/* Search */}
        <div style={{ ...cardStyle, padding: '1rem 1.25rem', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: inp, border: `1.5px solid ${bdr}`, borderRadius: 10, padding: '8px 14px', maxWidth: 480 }}>
            <Search size={18} color={muted} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search username..." style={{ border: 'none', outline: 'none', background: 'transparent', color: txt, fontSize: 14, width: '100%' }} />
          </div>
        </div>

        {/* Table */}
        <div style={{ ...cardStyle, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: darkMode ? '#0f172a' : '#f8fafc', borderBottom: `2px solid ${bdr}` }}>
                  {['User', 'Role', 'Permissions', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '13px 16px', textAlign: h === 'Actions' ? 'right' : 'left', fontSize: 11, fontWeight: 700, color: muted, textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length ? filtered.map(user => (
                  <tr key={user.userID} style={{ borderBottom: `1px solid ${bdr}` }}
                    onMouseEnter={e => e.currentTarget.style.background = darkMode ? '#334155' : '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: txt }}>{user.userName}</div>
                      <div style={{ fontSize: 12, color: muted }}>User ID #{user.userID}</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      {user.isAdmin
                        ? <span style={{ padding: '3px 10px', borderRadius: 9999, fontSize: 12, fontWeight: 700, background: darkMode ? '#78350f' : '#fef3c7', color: darkMode ? '#fde68a' : '#92400e' }}>Administrator</span>
                        : <span style={{ padding: '3px 10px', borderRadius: 9999, fontSize: 12, fontWeight: 700, background: darkMode ? '#1e3a5f' : '#dbeafe', color: darkMode ? '#93c5fd' : '#1e40af' }}>User</span>
                      }
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <button onClick={() => openEdit(user)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 7, border: `1.5px solid ${darkMode ? '#b45309' : '#d97706'}`, background: 'transparent', color: darkMode ? '#fbbf24' : '#d97706', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                        <KeyRound size={14} /> Set permissions
                      </button>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button onClick={() => openEdit(user)} title="Edit" style={{ padding: '6px 10px', borderRadius: 7, border: `1.5px solid ${accent}`, background: darkMode ? `${accent}22` : `${accent}15`, color: accent, cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Edit2 size={15} /></button>
                        <button onClick={() => remove(user.userID)} title="Delete" style={{ padding: '6px 10px', borderRadius: 7, border: '1.5px solid #ef4444', background: darkMode ? '#7f1d1d22' : '#fee2e2', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: muted, fontSize: 14 }}>No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
          <form onSubmit={submit} style={{ ...cardStyle, width: '100%', maxWidth: 860, maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            {/* Modal Header */}
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: `1.5px solid ${bdr}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <h5 style={{ margin: 0, fontWeight: 800, fontSize: '1.1rem', color: txt, display: 'flex', alignItems: 'center', gap: 9 }}>
                <KeyRound size={20} color={accent} /> {form.userID ? t.editUserPermissions : t.createUserAccount}
              </h5>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: muted, cursor: 'pointer', display: 'flex' }}><X size={20} /></button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1 }}>
              {/* User fields */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
                <div>
                  <label style={labelStyle}>{t.selectStaff} *</label>
                  <select required disabled={!!form.userID} value={form.staffID}
                    onChange={e => { const sel = staff.find(s => String(s.staffID) === e.target.value); setForm(f => ({ ...f, staffID: e.target.value, userName: !f.userID && sel ? sel.staffName : f.userName })); }}
                    style={inputStyle}>
                    <option value="">Select staff</option>
                    {staff.map(s => <option key={s.staffID} value={s.staffID}>{s.staffName} (ID #{s.staffID})</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>{t.userId}</label>
                  <input readOnly style={{ ...inputStyle, opacity: 0.7 }} value={form.staffID || '—'} />
                  <div style={{ fontSize: 11, color: muted, marginTop: 4 }}>Same as Staff ID</div>
                </div>
                <div>
                  <label style={labelStyle}>{t.username} *</label>
                  <input required minLength={3} style={inputStyle} value={form.userName} onChange={e => setForm(f => ({ ...f, userName: e.target.value }))} />
                </div>
                <div>
                  <label style={labelStyle}>{t.password} *</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input required type={showPassword ? 'text' : 'password'} style={{ ...inputStyle, flex: 1 }} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                    <button type="button" onClick={() => setShowPassword(v => !v)} style={{ padding: '0 12px', borderRadius: 10, border: `1.5px solid ${bdr}`, background: inp, color: muted, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <div style={{ fontSize: 11, color: muted, marginTop: 4 }}>No minimum length</div>
                </div>
              </div>

              {/* Admin checkbox */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 10, background: darkMode ? '#0f172a' : '#f8fafc', border: `1.5px solid ${bdr}`, marginBottom: 20 }}>
                <input type="checkbox" id="admin-check" checked={form.isAdmin} onChange={e => setForm(f => ({ ...f, isAdmin: e.target.checked }))}
                  style={{ width: 16, height: 16, cursor: 'pointer' }} />
                <label htmlFor="admin-check" style={{ fontWeight: 700, cursor: 'pointer', color: txt, margin: 0, display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Shield size={16} color="#f59e0b" /> Administrator (full system access)
                </label>
              </div>

              {/* Permissions grid */}
              {!form.isAdmin && (
                <>
                  <div style={{ borderTop: `1.5px solid ${bdr}`, paddingTop: 16, marginBottom: 12 }}>
                    <div style={{ fontWeight: 800, fontSize: 15, color: txt, marginBottom: 4 }}>{t.setUpPermissions}</div>
                    <div style={{ color: muted, fontSize: 13 }}>Select a whole module, or choose Read, Add, Update, and Delete separately.</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                    {modules.map(module => {
                      const allSel = actions.every(a => permissions.includes(`${module}.${a}`));
                      return (
                        <div key={module} style={{ border: `1.5px solid ${allSel ? accent : bdr}`, borderRadius: 12, padding: '14px', background: allSel ? (darkMode ? `${accent}18` : `${accent}08`) : (darkMode ? '#0f172a' : '#f8fafc') }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                            <input type="checkbox" id={`mod-${module}`} checked={allSel} onChange={() => toggleModule(module)} style={{ width: 15, height: 15, cursor: 'pointer' }} />
                            <label htmlFor={`mod-${module}`} style={{ fontWeight: 700, cursor: 'pointer', color: allSel ? accent : txt, margin: 0, fontSize: 14 }}>{module}</label>
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {actions.map(action => {
                              const name = `${module}.${action}`;
                              const sel = permissions.includes(name);
                              return (
                                <button key={name} type="button" onClick={() => toggle(name)}
                                  style={{ padding: '4px 10px', borderRadius: 7, fontSize: 12, fontWeight: 700, cursor: 'pointer', border: `1.5px solid ${sel ? accent : bdr}`, background: sel ? accent : 'transparent', color: sel ? '#fff' : muted, display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.12s' }}>
                                  {sel && <Check size={11} />}{action}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '1rem 1.5rem', borderTop: `1.5px solid ${bdr}`, display: 'flex', justifyContent: 'flex-end', gap: 10, flexShrink: 0 }}>
              <button type="button" onClick={() => setShowForm(false)} style={{ padding: '9px 20px', borderRadius: 9, border: `1.5px solid ${bdr}`, background: darkMode ? '#334155' : '#f1f5f9', color: darkMode ? '#e2e8f0' : '#475569', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                <X size={15} style={{ marginRight: 6 }} />{t.cancel}
              </button>
              <button type="submit" disabled={saving} style={{ padding: '9px 22px', borderRadius: 9, border: 'none', background: accent, color: '#fff', fontWeight: 700, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Save size={15} />{saving ? t.saving : form.userID ? t.updateUser : t.createUserAccount}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
