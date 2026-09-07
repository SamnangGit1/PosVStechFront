import React from 'react';
import { X, Lock, Unlock, DollarSign } from 'lucide-react';
import './CashSessionModals.css';

export function OpenCashModal({ isOpen, onClose, onSubmit, darkMode, user, openingCashNote, setOpeningCashNote, cashOpenPasscode, setCashOpenPasscode }) {
  if (!isOpen) return null;

  return (
    <div className="cash-modal-overlay">
      <div className={`cash-modal ${darkMode ? 'dark' : ''}`}>
        <div className="cash-modal-header">
          <h2 className="cash-modal-title">
            <Unlock size={20} color="#2563eb" />
            Open Cash Register
          </h2>
          <button className="cash-modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="cash-modal-body">
          <p style={{ fontSize: '0.875rem', color: darkMode ? '#94a3b8' : '#475569', marginBottom: '1.5rem' }}>
            Please enter your passcode to start a new cash session as <strong>{user?.username || 'Cashier'}</strong>.
          </p>
          <div className="cash-form-group">
            <label>Opening Note (Optional)</label>
            <input
              type="text"
              className="cash-input"
              placeholder="e.g., Morning shift started"
              value={openingCashNote}
              onChange={(e) => setOpeningCashNote(e.target.value)}
            />
          </div>
          <div className="cash-form-group">
            <label>Passcode (6 digits) *</label>
            <input
              type="password"
              className="cash-input"
              placeholder="Enter passcode"
              maxLength={6}
              value={cashOpenPasscode}
              onChange={(e) => setCashOpenPasscode(e.target.value)}
            />
          </div>
        </div>
        <div className="cash-modal-footer">
          <button className="cash-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="cash-btn-submit" onClick={onSubmit} disabled={cashOpenPasscode.length < 6}>
            Open Register
          </button>
        </div>
      </div>
    </div>
  );
}

export function CloseCashModal({ isOpen, onClose, onSubmit, darkMode, user, cashCloseNote, setCashCloseNote, cashClosePasscode, setCashClosePasscode, previewData }) {
  if (!isOpen) return null;

  return (
    <div className="cash-modal-overlay">
      <div className={`cash-modal ${darkMode ? 'dark' : ''}`}>
        <div className="cash-modal-header">
          <h2 className="cash-modal-title">
            <Lock size={20} color="#ef4444" />
            Close Cash Register
          </h2>
          <button className="cash-modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <div className="cash-modal-body">
          <p style={{ fontSize: '0.875rem', color: darkMode ? '#94a3b8' : '#475569', marginBottom: '1.5rem' }}>
            Review your session totals before closing the register.
          </p>
          
          <div className="cash-summary-box">
            <div className="cash-summary-row">
              <span className="cash-summary-label">Cashier</span>
              <span className="cash-summary-value">{user?.username || 'Cashier'}</span>
            </div>
            <div className="cash-summary-row">
              <span className="cash-summary-label">Total Orders</span>
              <span className="cash-summary-value">{previewData?.count || 0}</span>
            </div>
            <div className="cash-summary-row" style={{ marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: `1px solid ${darkMode ? '#475569' : '#cbd5e1'}` }}>
              <span className="cash-summary-label">Total Amount</span>
              <span className="cash-summary-value highlight">${Number(previewData?.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="cash-form-group">
            <label>Closing Note (Optional)</label>
            <input
              type="text"
              className="cash-input"
              placeholder="e.g., End of shift, cash balanced"
              value={cashCloseNote}
              onChange={(e) => setCashCloseNote(e.target.value)}
            />
          </div>
          <div className="cash-form-group">
            <label>Passcode (6 digits) *</label>
            <input
              type="password"
              className="cash-input"
              placeholder="Enter passcode"
              maxLength={6}
              value={cashClosePasscode}
              onChange={(e) => setCashClosePasscode(e.target.value)}
            />
          </div>
        </div>
        <div className="cash-modal-footer">
          <button className="cash-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="cash-btn-submit close-session" onClick={onSubmit} disabled={cashClosePasscode.length < 6}>
            Close Register
          </button>
        </div>
      </div>
    </div>
  );
}
