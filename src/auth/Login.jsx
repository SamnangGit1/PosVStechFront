import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, LogIn, Sparkles, ShieldCheck, ShoppingCart, BarChart3 } from 'lucide-react';
import CryptoJS from 'crypto-js';
import authService from '../auth/authService';
import { useLanguage } from '../context/LanguageContext';

const Login = () => {
  const [formData, setFormData] = useState({ UserName: '', Password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    if (authService.isAuthenticated()) {
      navigate('/MainContent/Dashboard', { replace: true });
    } else {
      authService.logout();
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const preciseLocation = await new Promise((resolve) => {
        if (!navigator.geolocation) return resolve({});
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => resolve({
            Location: `GPS: ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`,
            MapUrl: `https://maps.google.com/?q=${coords.latitude},${coords.longitude}`,
          }),
          () => resolve({}),
          { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
        );
      });
      const encryptedData = {
        UserName: CryptoJS.AES.encrypt(formData.UserName, 'secret-key').toString(),
        Password: CryptoJS.AES.encrypt(formData.Password, 'secret-key').toString(),
        ...preciseLocation,
      };

      const apiUrl = import.meta.env.VITE_API_USER_URL || 'http://localhost:8080/api/User';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(encryptedData),
      });

      const rawResponse = await response.text();
      let data;
      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error('Invalid server response');
      }

      if (response.ok) {
        const decryptedText = CryptoJS.AES.decrypt(data.data, 'secret-key').toString(CryptoJS.enc.Utf8);
        const decryptedData = JSON.parse(decryptedText);

        const userData = {
          token: decryptedData.token,
          username: decryptedData.username,
          userID: decryptedData.userID,
          isAdmin: decryptedData.isAdmin,
          profile: decryptedData.profile || 'userDefault.png',
        };

        const permissionUrl = import.meta.env.VITE_API_USER_PERMISSION_URL || 'http://localhost:8080/api/UserPermission';
        try {
          const permissionsResponse = await fetch(`${permissionUrl}/by-user/${decryptedData.userID}`, {
            headers: { Authorization: `Bearer ${decryptedData.token}` },
          });
          if (permissionsResponse.ok) {
            userData.permissions = await permissionsResponse.json();
          }
        } catch (permError) {
          console.error('Error fetching permissions:', permError);
        }

        authService.login(userData);
        navigate('/MainContent/Dashboard', { replace: true });
      } else {
        setError(data.message || 'Invalid username or password');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(circle at top left, rgba(96,165,250,0.18), transparent 28%), radial-gradient(circle at bottom right, rgba(139,92,246,0.16), transparent 30%), linear-gradient(135deg, #020817 0%, #0f172a 30%, #111827 100%)',
        padding: '24px',
      }}
    >
      <button
        type="button"
        onClick={() => setLanguage(language === 'en' ? 'km' : 'en')}
        title={t.language}
        style={{ position: 'fixed', top: 18, right: 18, zIndex: 2, border: '1px solid rgba(148,163,184,0.3)', borderRadius: 10, padding: '8px 12px', background: 'rgba(15,23,42,0.7)', color: '#e2e8f0', cursor: 'pointer', fontWeight: 700 }}
      >
        {language === 'en' ? 'ខ្មែរ' : 'EN'}
      </button>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.05fr 1fr',
          width: '100%',
          maxWidth: '1100px',
          minHeight: '680px',
          borderRadius: '30px',
          overflow: 'hidden',
          border: '1px solid rgba(148,163,184,0.18)',
          background: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(18px)',
          boxShadow: '0 30px 90px rgba(2, 6, 23, 0.7)',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(15,23,42,0.88) 35%, rgba(30,41,59,0.95))',
            padding: '44px 42px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            borderRight: '1px solid rgba(148,163,184,0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 30 }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', boxShadow: '0 20px 35px rgba(59,130,246,0.25)' }}>
              <ShoppingCart size={26} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#93c5fd', fontWeight: 700 }}>VSTech</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#f8fbff' }}>POS System</div>
            </div>
          </div>

          <h1 style={{ margin: 0, fontSize: '3rem', lineHeight: 1.05, color: '#ffffff', fontWeight: 800, maxWidth: 340 }}>
            Smarter retail operations start here.
          </h1>
          <p style={{ marginTop: 18, color: '#c7d2fe', fontSize: 16, lineHeight: 1.7, maxWidth: 420 }}>
            Manage sales, stock, purchases, customers, and promotions from one fast and modern control center.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 14, marginTop: 34 }}>
            {[['Secure', ShieldCheck], ['Fast', Sparkles], ['Insights', BarChart3]].map(([label, Icon]) => (
              <div key={label} style={{ background: 'rgba(15, 23, 42, 0.38)', border: '1px solid rgba(148,163,184,0.12)', borderRadius: 18, padding: '16px 14px', textAlign: 'center' }}>
                <Icon size={20} color="#8b5cf6" style={{ marginBottom: 10 }} />
                <div style={{ color: '#f8fbff', fontWeight: 700, fontSize: 14 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 36px', background: 'rgba(15, 23, 42, 0.45)' }}>
          <div style={{ width: '100%', maxWidth: 440 }}>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 72, height: 72, borderRadius: 22, background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', boxShadow: '0 18px 32px rgba(59,130,246,0.25)' }}>
                <Lock size={30} color="#fff" />
              </div>
              <h2 style={{ margin: '18px 0 8px', color: '#f8fbff', fontSize: 32, fontWeight: 800 }}>Welcome back</h2>
              <p style={{ margin: 0, color: '#94a3b8', fontSize: 15 }}>Sign in to continue to your workspace</p>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239,68,68,0.35)', color: '#fca5a5', borderRadius: 14, padding: '12px 14px', marginBottom: 18, fontSize: 14 }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', color: '#dbeafe', marginBottom: 8, fontWeight: 600, fontSize: 13 }}>Username</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type="text"
                    name="UserName"
                    value={formData.UserName}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    required
                    disabled={loading}
                    style={{ width: '100%', padding: '14px 14px 14px 46px', borderRadius: 14, border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(15, 23, 42, 0.5)', color: '#e2e8f0', fontSize: 15, outline: 'none' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 22 }}>
                <label style={{ display: 'block', color: '#dbeafe', marginBottom: 8, fontWeight: 600, fontSize: 13 }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="Password"
                    value={formData.Password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    disabled={loading}
                    style={{ width: '100%', padding: '14px 46px 14px 46px', borderRadius: 14, border: '1px solid rgba(148,163,184,0.2)', background: 'rgba(15, 23, 42, 0.5)', color: '#e2e8f0', fontSize: 15, outline: 'none' }}
                  />
                  <button type="button" onClick={() => setShowPassword((prev) => !prev)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  border: 'none',
                  borderRadius: 14,
                  padding: '15px 18px',
                  background: loading ? '#3b82f6' : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                  color: '#fff',
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 18px 30px rgba(59,130,246,0.28)',
                  transition: 'transform 0.2s ease, filter 0.2s ease',
                }}
              >
                {loading ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', animation: 'spin 0.8s linear infinite' }} />
                    Signing in...
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <LogIn size={18} />
                    Sign in
                  </div>
                )}
              </button>
            </form>

            <div style={{ marginTop: 22, textAlign: 'center', color: '#94a3b8', fontSize: 12 }}>
              © 2026 Vstechpos • Management System by Mr. Samnang
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Login;
