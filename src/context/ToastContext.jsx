import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((message, type = 'success') => {
    const id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    setToasts(current => [...current, { id, message, type }]);
    window.setTimeout(() => setToasts(current => current.filter(toast => toast.id !== id)), 3500);
  }, []);
  // Older pages still call alert(). Redirect them so no create/update flow can
  // freeze behind a browser dialog while those pages are being modernised.
  useEffect(() => {
    const nativeAlert = window.alert;
    window.alert = message => showToast(String(message), 'error');
    return () => { window.alert = nativeAlert; };
  }, [showToast]);
  const value = useMemo(() => ({ showToast }), [showToast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 3000, display: 'grid', gap: 10, width: 'min(360px, calc(100vw - 40px))' }}>
        {toasts.map(toast => <div key={toast.id} role="status" style={{ padding: '14px 16px', borderRadius: 12, color: '#fff', background: toast.type === 'error' ? '#b91c1c' : toast.type === 'warning' ? '#b45309' : '#15803d', boxShadow: '0 12px 30px rgba(15,23,42,.25)', fontWeight: 600, animation: 'toast-in .18s ease-out' }}>{toast.message}</div>)}
      </div>
      <style>{'@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }'}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
