import React, { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, ChevronLeft, ChevronRight, Building2, X } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import './Vendor.css';
import ApiConstants from '../api/constand.jsx';

export default function VendorManagement() {
  const { darkMode } = useOutletContext();
  const { t } = useLanguage();

  const [vendors, setVendors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [formData, setFormData] = useState({
    vendorID: 0, vendorName: '', companyName: '', contactNumber: '', email: '', address: '', status: 'Active'
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const API_URL = `${ApiConstants.apiurl}/vendor`;
  const itemsPerPage = 10;

  useEffect(() => { fetchVendors(); }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      if (response.ok) setVendors(await response.json());
    } catch { showMessage('Error fetching vendors', 'error'); }
    finally { setLoading(false); }
  };

  const filteredVendors = vendors.filter(v =>
    v.vendorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.contactNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredVendors.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedVendors = filteredVendors.slice(startIndex, startIndex + itemsPerPage);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = (mode, vendor = null) => {
    setModalMode(mode);
    if (vendor) {
      setSelectedVendor(vendor);
      setFormData({ vendorID: vendor.vendorID, vendorName: vendor.vendorName, companyName: vendor.companyName, contactNumber: vendor.contactNumber, email: vendor.email || '', address: vendor.address, status: vendor.status || 'Active' });
    } else { resetForm(); }
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setSelectedVendor(null); resetForm(); };

  const validateForm = () => {
    if (!formData.vendorName.trim()) { showMessage(`${t.vendorName} is required`, 'error'); return false; }
    if (!formData.companyName.trim()) { showMessage(`${t.companyName} is required`, 'error'); return false; }
    if (!formData.email.trim()) { showMessage(`${t.email} is required`, 'error'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) { showMessage('Invalid email', 'error'); return false; }
    if (!formData.contactNumber.trim()) { showMessage(`${t.contactNumber} is required`, 'error'); return false; }
    if (!formData.address.trim()) { showMessage(`${t.address} is required`, 'error'); return false; }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      if (modalMode === 'edit') {
        const response = await fetch(`${API_URL}/${formData.vendorID}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ vendorID: formData.vendorID, vendorName: formData.vendorName, companyName: formData.companyName, email: formData.email, contactNumber: formData.contactNumber, address: formData.address })
        });
        if (response.ok) { showMessage('Vendor updated!', 'success'); await fetchVendors(); closeModal(); }
        else { showMessage('Failed to update vendor', 'error'); }
      } else {
        const fd = new FormData();
        fd.append('VendorName', formData.vendorName); fd.append('CompanyName', formData.companyName);
        fd.append('Email', formData.email); fd.append('ContactNumber', formData.contactNumber);
        fd.append('Address', formData.address);
        const response = await fetch(API_URL, { method: 'POST', body: fd });
        if (response.ok) { showMessage('Vendor added!', 'success'); await fetchVendors(); closeModal(); }
        else { showMessage('Failed to add vendor', 'error'); }
      }
    } catch (e) { showMessage('Error: ' + e.message, 'error'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vendor?')) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (response.ok) { showMessage('Vendor deleted!', 'success'); fetchVendors(); }
      else { showMessage('Failed to delete', 'error'); }
    } catch { showMessage('Error deleting vendor', 'error'); }
    finally { setLoading(false); }
  };

  const resetForm = () => setFormData({ vendorID: 0, vendorName: '', companyName: '', contactNumber: '', email: '', address: '', status: 'Active' });
  const showMessage = (text, type) => { setMessage({ text, type }); setTimeout(() => setMessage({ text: '', type: '' }), 4000); };

  // Dark mode inline styles
  const dm = {
    page: { backgroundColor: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#f8fafc' : '#0f172a' },
    card: { background: darkMode ? '#1e293b' : '#ffffff', border: `1px solid ${darkMode ? '#334155' : '#f1f5f9'}` },
    title: { color: darkMode ? '#f8fafc' : '#0f172a' },
    subtitle: { color: darkMode ? '#94a3b8' : '#64748b' },
    inputGroup: { background: darkMode ? '#1e293b' : '#ffffff', border: `1px solid ${darkMode ? '#475569' : '#e2e8f0'}` },
    input: { color: darkMode ? '#f8fafc' : '#0f172a', background: 'transparent' },
    thBg: { background: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#94a3b8' : '#64748b', borderBottomColor: darkMode ? '#334155' : '#e2e8f0' },
    tdBorder: { borderBottomColor: darkMode ? '#1e293b' : '#f1f5f9' },
    tdText: { color: darkMode ? '#e2e8f0' : '#0f172a' },
    tdMuted: { color: darkMode ? '#94a3b8' : '#475569' },
    modal: { background: darkMode ? '#1e293b' : '#ffffff' },
    modalHeader: { borderBottomColor: darkMode ? '#334155' : '#e2e8f0' },
    modalFooter: { borderTopColor: darkMode ? '#334155' : '#e2e8f0' },
    formInput: { background: darkMode ? '#0f172a' : '#f8fafc', borderColor: darkMode ? '#475569' : '#cbd5e1', color: darkMode ? '#f8fafc' : '#0f172a' },
    formLabel: { color: darkMode ? '#94a3b8' : '#475569' },
    btnSecondary: { background: darkMode ? '#334155' : '#f1f5f9', color: darkMode ? '#e2e8f0' : '#475569' },
    pageBtn: { background: darkMode ? '#1e293b' : '#ffffff', borderColor: darkMode ? '#475569' : '#e2e8f0', color: darkMode ? '#e2e8f0' : '#475569' },
    paginationText: { color: darkMode ? '#94a3b8' : '#64748b' },
  };

  return (
    <div style={{ ...dm.page, minHeight: '100vh', padding: '2rem 1.5rem', fontFamily: "'Outfit', sans-serif" }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem', ...dm.title }}>{t.vendorManagement}</h1>
          <p style={dm.subtitle}>{t.vendorSubtitle}</p>
        </div>

        {message.text && (
          <div style={{ padding: '1rem', borderRadius: '0.75rem', marginBottom: '1.5rem', background: message.type === 'success' ? '#dcfce7' : '#fee2e2', color: message.type === 'success' ? '#166534' : '#991b1b', border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fecaca'}`, fontWeight: 600 }}>
            {message.text}
          </div>
        )}

        <div style={{ ...dm.card, borderRadius: '1rem', padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ width: '100%', maxWidth: '400px' }}>
              <div style={{ ...dm.inputGroup, display: 'flex', alignItems: 'center', borderRadius: '0.75rem', padding: '0.5rem 1rem' }}>
                <Search size={18} color="#94a3b8" />
                <input type="text" style={{ ...dm.input, border: 'none', outline: 'none', width: '100%', fontSize: '0.875rem', paddingLeft: '0.5rem' }} placeholder={t.searchVendors} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
            </div>
            <button className="vendor-btn-primary" onClick={() => openModal('add')}>
              <Plus size={18} /> {t.addVendor}
            </button>
          </div>
        </div>

        <div style={{ ...dm.card, borderRadius: '1rem', padding: 0, overflowX: 'auto', marginBottom: '1.5rem' }}>
          <table className="vendor-table">
            <thead>
              <tr>
                {[t.image, t.vendorName, t.companyName, t.contactNumber, t.address, t.status, t.actions].map(h => (
                  <th key={h} style={{ ...dm.thBg, padding: '1rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: h === t.actions ? 'right' : 'left' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && paginatedVendors.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '3rem 1rem', ...dm.paginationText }}>{t.loading}</td></tr>
              ) : paginatedVendors.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '3rem 1rem', ...dm.paginationText }}>{t.noVendorsFound}</td></tr>
              ) : paginatedVendors.map(vendor => (
                <tr key={vendor.vendorID} style={{ borderBottom: `1px solid ${darkMode ? '#1e293b' : '#f1f5f9'}` }}>
                  <td style={{ padding: '1rem' }}><div className="vendor-avatar"><Building2 size={20} /></div></td>
                  <td style={{ padding: '1rem', fontWeight: 600, ...dm.tdText }}>{vendor.vendorName}</td>
                  <td style={{ padding: '1rem', ...dm.tdMuted }}>{vendor.companyName}</td>
                  <td style={{ padding: '1rem', ...dm.tdMuted }}>{vendor.contactNumber}</td>
                  <td style={{ padding: '1rem', ...dm.tdMuted }}>{vendor.address}</td>
                  <td style={{ padding: '1rem' }}>
                    <span className={`vendor-badge ${vendor.status === 'Active' ? 'active' : 'inactive'}`}>{vendor.status === 'Active' ? t.active : t.inactive}</span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                      <button className="vendor-action-btn view" onClick={() => openModal('view', vendor)} title={t.view}><Eye size={16} /></button>
                      <button className="vendor-action-btn edit" onClick={() => openModal('edit', vendor)} title={t.edit}><Edit2 size={16} /></button>
                      <button className="vendor-action-btn delete" onClick={() => handleDelete(vendor.vendorID)} title={t.delete}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ padding: '1rem 1.5rem', borderTop: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ fontSize: '0.875rem', ...dm.paginationText }}>
              {t.showing} {filteredVendors.length > 0 ? startIndex + 1 : 0} — {Math.min(startIndex + itemsPerPage, filteredVendors.length)} {t.of} {filteredVendors.length}
            </div>
            <div className="vendor-pagination">
              <button style={dm.pageBtn} className="vendor-page-btn" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}><ChevronLeft size={16} /></button>
              <span style={{ fontSize: '0.875rem', fontWeight: 600, padding: '0 0.5rem', ...dm.tdText }}>{currentPage}</span>
              <button style={dm.pageBtn} className="vendor-page-btn" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0}><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="vendor-modal-overlay">
          <div style={{ ...dm.modal, borderRadius: '1.5rem', width: '100%', maxWidth: '32rem', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem', borderBottom: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h5 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, ...dm.title }}>
                {modalMode === 'add' ? t.addVendor : modalMode === 'edit' ? t.editVendor : t.viewVendor}
              </h5>
              <button className="vendor-modal-close" onClick={closeModal}><X size={20} /></button>
            </div>

            <div style={{ padding: '1.5rem', maxHeight: '70vh', overflowY: 'auto' }}>
              {[
                { key: 'vendorName', label: t.vendorName, type: 'text' },
                { key: 'companyName', label: t.companyName, type: 'text' },
                { key: 'contactNumber', label: t.contactNumber, type: 'text' },
                { key: 'email', label: t.email, type: 'email' },
                { key: 'address', label: t.address, type: 'textarea' },
              ].map(({ key, label, type }) => (
                <div key={key} style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em', ...dm.formLabel }}>{label} {key !== 'address' ? '*' : ''}</label>
                  {type === 'textarea' ? (
                    <textarea name={key} rows="3" value={formData[key]} onChange={handleInputChange} disabled={modalMode === 'view'}
                      style={{ width: '100%', border: `1px solid ${dm.formInput.borderColor}`, borderRadius: '0.75rem', padding: '0.625rem 1rem', fontSize: '0.875rem', background: dm.formInput.background, color: dm.formInput.color, resize: 'vertical', outline: 'none' }} />
                  ) : (
                    <input type={type} name={key} value={formData[key]} onChange={handleInputChange} disabled={modalMode === 'view'}
                      style={{ width: '100%', border: `1px solid ${dm.formInput.borderColor}`, borderRadius: '0.75rem', padding: '0.625rem 1rem', fontSize: '0.875rem', ...dm.formInput, outline: 'none' }} />
                  )}
                </div>
              ))}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.05em', ...dm.formLabel }}>{t.status}</label>
                <select name="status" value={formData.status} onChange={handleInputChange} disabled={modalMode === 'view'}
                  style={{ width: '100%', border: `1px solid ${dm.formInput.borderColor}`, borderRadius: '0.75rem', padding: '0.625rem 1rem', fontSize: '0.875rem', ...dm.formInput, outline: 'none' }}>
                  <option value="Active">{t.active}</option>
                  <option value="Inactive">{t.inactive}</option>
                </select>
              </div>
            </div>

            <div style={{ padding: '1.25rem 1.5rem', borderTop: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button style={{ ...dm.btnSecondary, border: 'none', borderRadius: '0.75rem', padding: '0.625rem 1.25rem', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }} onClick={closeModal}>
                {modalMode === 'view' ? t.close : t.cancel}
              </button>
              {modalMode !== 'view' && (
                <button className="vendor-btn-primary" onClick={handleSubmit} disabled={loading}>
                  {loading ? t.saving : modalMode === 'edit' ? t.update : t.save}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}