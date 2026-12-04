import React, { useState, useEffect } from 'react';
import { Eye, Pencil, Trash2, Plus, X, Search, ShoppingCart, Calendar } from 'lucide-react';
import authService from '../auth/authService';
import './Purchase.css';
import ApiConstants from '../api/constand.jsx';

const PurchaseManagement = () => {
  const API_BASE = ApiConstants.apiurl;

  const [purchases, setPurchases] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('');
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    invoiceNo: '',
    vendorID: '',
    staffID: String(authService.getCurrentUser()?.userID || ''),
    paymentMethod: 'Cash',
    isPay: false,
    paymentDate: new Date().toISOString().split('T')[0],
    note: '',
    details: []
  });

  const [detailForm, setDetailForm] = useState({
    productID: '',
    stockQuantity: '',
    price: '',
    unit: ''
  });

  useEffect(() => {
    fetchPurchases();
    fetchVendors();
    fetchProducts();
  }, []);

  const fetchPurchases = async () => {
    try {
      const res = await fetch(`${API_BASE}/Purchase`);
      if (!res.ok) throw new Error('Failed to fetch purchases');
      const data = await res.json();
      setPurchases(data);
    } catch (err) {
      console.error('Error fetching purchases:', err);
      setError('Failed to load purchases');
    }
  };

  const fetchVendors = async () => {
    try {
      const res = await fetch(`${API_BASE}/Vendor`);
      if (!res.ok) throw new Error('Failed to fetch vendors');
      const data = await res.json();
      setVendors(data);
    } catch (err) {
      console.error('Error fetching vendors:', err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/Product`);
      if (!res.ok) throw new Error('Failed to fetch products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
    }
  };

  const openModal = (mode, purchase = null) => {
    setModalMode(mode);
    setSelectedPurchase(purchase);
    setError('');

    if (mode === 'add') {
      setFormData({
        invoiceNo: `INV${Date.now()}`,
        vendorID: '',
        // UserID and StaffID are the same in this application. Always record
        // the signed-in user rather than letting someone choose another staff.
        staffID: String(authService.getCurrentUser()?.userID || ''),
        paymentMethod: 'Cash',
        isPay: false,
        paymentDate: new Date().toISOString().split('T')[0],
        note: '',
        details: []
      });
    } else if (mode === 'edit' && purchase) {
      setFormData({
        invoiceNo: purchase.invoiceNo,
        vendorID: purchase.vendorID,
        staffID: purchase.staffID,
        paymentMethod: purchase.paymentMethod,
        isPay: purchase.isPay,
        paymentDate: purchase.paymenthDate?.split('T')[0] || new Date().toISOString().split('T')[0],
        note: purchase.note || '',
        details: purchase.purchaseDetails?.map(d => ({
          productID: d.productID,
          productName: d.product?.productName || '',
          stockQuantity: d.stockQuantity,
          price: d.price,
          unit: d.unit || d.product?.packageUnit || d.product?.stockUnit || ''
        })) || []
      });
    }

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPurchase(null);
    setDetailForm({ productID: '', stockQuantity: '', price: '', unit: '' });
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDetailChange = (e) => {
    const { name, value } = e.target;
    if (name === 'productID' && value) {
      const product = products.find(p => p.productID == value);
      const nextUnit = product?.packageUnit || product?.stockUnit || '';
      setDetailForm(prev => ({ ...prev, productID: value, unit: nextUnit }));
      return;
    }
    setDetailForm(prev => ({ ...prev, [name]: value }));
  };

  const addDetail = () => {
    if (!detailForm.productID || !detailForm.stockQuantity || !detailForm.price) {
      setError('Please fill all product details');
      return;
    }

    const quantity = parseInt(detailForm.stockQuantity);
    const price = parseFloat(detailForm.price);

    if (quantity <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }

    if (price < 0) {
      setError('Price cannot be negative');
      return;
    }

    const product = products.find(p => p.productID == detailForm.productID);

    if (!product) {
      setError('Product not found');
      return;
    }

    const unit = detailForm.unit || product.packageUnit || product.stockUnit || '';
    const existingIndex = formData.details.findIndex(d =>
      d.productID === parseInt(detailForm.productID) &&
      String(d.unit || '').trim().toLowerCase() === String(unit).trim().toLowerCase()
    );

    if (existingIndex !== -1) {
      setFormData(prev => ({
        ...prev,
        details: prev.details.map((d, i) =>
          i === existingIndex
            ? { ...d, stockQuantity: quantity, price: price, unit }
            : d
        )
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        details: [...prev.details, {
          productID: parseInt(detailForm.productID),
          productName: product.productName || '',
          stockQuantity: quantity,
          price: price,
          unit
        }]
      }));
    }

    setDetailForm({ productID: '', stockQuantity: '', price: '', unit: '' });
    setError('');
  };

  const removeDetail = (index) => {
    setFormData(prev => ({
      ...prev,
      details: prev.details.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    if (!formData.vendorID) {
      setError('Please select a vendor');
      setLoading(false);
      return;
    }

    if (!formData.staffID) {
      setError('Your login is not linked to a staff account. Please log in again.');
      setLoading(false);
      return;
    }

    if (formData.details.length === 0) {
      setError('Please add at least one product');
      setLoading(false);
      return;
    }

    const payload = {
      invoiceNo: formData.invoiceNo,
      vendorID: parseInt(formData.vendorID),
      staffID: parseInt(formData.staffID),
      paymentMethod: formData.paymentMethod,
      isPay: formData.isPay,
      paymentDate: formData.paymentDate,
      note: formData.note,
      details: formData.details.map(d => ({
        productID: d.productID,
        stockQuantity: d.stockQuantity,
        unit: d.unit || '',
        price: d.price
      }))
    };

    try {
      let res;
      if (modalMode === 'add') {
        res = await fetch(`${API_BASE}/Purchase`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else if (modalMode === 'edit') {
        res = await fetch(`${API_BASE}/Purchase/${selectedPurchase.purchaseID}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        // Just reload
        await fetchPurchases();
        closeModal();
      } else {
        const errorData = await res.json();
        setError(errorData.message || 'Error saving purchase');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this purchase?')) return;

    try {
      const res = await fetch(`${API_BASE}/Purchase/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        fetchPurchases();
      } else {
        const errorData = await res.json();
        alert(errorData.message || 'Error deleting purchase');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const filteredPurchases = purchases.filter(p =>
    p.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.vendor?.vendorName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateTotal = (details) => {
    return details?.reduce((sum, d) => sum + (d.stockQuantity * d.price), 0) || 0;
  };

  return (
    <div className="purchase-page">
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <h1 className="purchase-header-title">
              <ShoppingCart size={28} color="#2563eb" style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} />
              Purchase Transactions
            </h1>
            <p className="purchase-header-subtitle">Manage your purchase orders and vendor invoices</p>
          </div>
          <button className="purchase-btn-primary" onClick={() => openModal('add')}>
            <Plus size={18} />
            New Purchase
          </button>
        </div>

        <div className="purchase-card">
          <div style={{ width: '100%', maxWidth: '400px' }}>
            <div className="purchase-input-group">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                className="purchase-input"
                placeholder="Search by invoice or vendor name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="purchase-card" style={{ padding: 0, overflowX: 'auto' }}>
          <table className="purchase-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Vendor</th>
                <th>Staff</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Items</th>
                <th>Total</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                    No purchases found
                  </td>
                </tr>
              ) : (
                filteredPurchases.map((purchase) => (
                  <tr key={purchase.purchaseID}>
                    <td style={{ fontWeight: 700, color: '#2563eb' }}>#{purchase.invoiceNo}</td>
                    <td>{new Date(purchase.purchaseDate).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 600 }}>{purchase.vendor?.vendorName || 'N/A'}</td>
                    <td>{purchase.staff?.staffName || 'N/A'}</td>
                    <td>
                      <span className="badge badge-info">{purchase.paymentMethod}</span>
                    </td>
                    <td>
                      <span className={`badge ${purchase.isPay ? 'badge-paid' : 'badge-unpaid'}`}>
                        {purchase.isPay ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td>{purchase.purchaseDetails?.length || 0} items</td>
                    <td style={{ fontWeight: 700 }}>${calculateTotal(purchase.purchaseDetails).toFixed(2)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                        <button className="purchase-action-btn view" onClick={() => openModal('view', purchase)} title="View">
                          <Eye size={16} />
                        </button>
                        <button className="purchase-action-btn edit" onClick={() => openModal('edit', purchase)} title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button className="purchase-action-btn delete" onClick={() => handleDelete(purchase.purchaseID)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="purchase-modal-overlay">
          <div className="purchase-modal">
            <div className="purchase-modal-header">
              <h5 className="purchase-modal-title">
                {modalMode === 'add' && 'New Purchase'}
                {modalMode === 'edit' && 'Edit Purchase'}
                {modalMode === 'view' && 'Purchase Details'}
              </h5>
              <button className="purchase-modal-close" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <div className="purchase-modal-body">
              {error && <div className="error-alert">{error}</div>}

              {modalMode === 'view' ? (
                <div>
                  <div className="grid-2">
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Invoice No</span>
                      <div style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a' }}>{selectedPurchase?.invoiceNo}</div>
                    </div>
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Date</span>
                      <div style={{ fontSize: '1rem', fontWeight: 600 }}>{new Date(selectedPurchase?.purchaseDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="grid-2">
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Vendor</span>
                      <div style={{ fontSize: '1rem', fontWeight: 600 }}>{selectedPurchase?.vendor?.vendorName}</div>
                    </div>
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Staff</span>
                      <div style={{ fontSize: '1rem', fontWeight: 600 }}>{selectedPurchase?.staff?.staffName}</div>
                    </div>
                  </div>
                  <div className="grid-2">
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Payment Method</span>
                      <div style={{ fontSize: '1rem', fontWeight: 600 }}>{selectedPurchase?.paymentMethod}</div>
                    </div>
                    <div>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Status</span>
                      <div style={{ marginTop: '0.25rem' }}>
                        <span className={`badge ${selectedPurchase?.isPay ? 'badge-paid' : 'badge-unpaid'}`}>
                          {selectedPurchase?.isPay ? 'Paid' : 'Unpaid'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {selectedPurchase?.note && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem' }}>
                      <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Note</span>
                      <p style={{ margin: 0, marginTop: '0.25rem', fontSize: '0.875rem' }}>{selectedPurchase.note}</p>
                    </div>
                  )}

                  <hr style={{ margin: '1.5rem 0', borderColor: '#e2e8f0' }} />
                  <h6 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem' }}>Purchase Items</h6>
                  <table className="purchase-table" style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', overflow: 'hidden' }}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedPurchase?.purchaseDetails?.map((detail, idx) => (
                        <tr key={idx}>
                          <td style={{ fontWeight: 600 }}>{detail.product?.productName}</td>
                          <td>{detail.stockQuantity}</td>
                          <td>${detail.price.toFixed(2)}</td>
                          <td style={{ fontWeight: 600 }}>${(detail.stockQuantity * detail.price).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <th colSpan="3" style={{ textAlign: 'right', fontSize: '1rem', color: '#0f172a' }}>Grand Total:</th>
                        <th style={{ fontSize: '1.125rem', color: '#2563eb' }}>${calculateTotal(selectedPurchase?.purchaseDetails).toFixed(2)}</th>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div>
                  <div className="grid-2">
                    <div>
                      <label className="purchase-form-label">Invoice No *</label>
                      <input
                        type="text"
                        className="purchase-form-input"
                        name="invoiceNo"
                        value={formData.invoiceNo}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label className="purchase-form-label">Payment Date *</label>
                      <input
                        type="date"
                        className="purchase-form-input"
                        name="paymentDate"
                        value={formData.paymentDate}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <div className="grid-2">
                    <div>
                      <label className="purchase-form-label">Vendor *</label>
                      <select
                        className="purchase-form-select"
                        name="vendorID"
                        value={formData.vendorID}
                        onChange={handleInputChange}
                      >
                        <option value="">Select Vendor</option>
                        {vendors.map(v => (
                          <option key={v.vendorID} value={v.vendorID}>
                            {v.vendorName} - {v.companyName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="purchase-form-label">Staff</label>
                      <input
                        className="purchase-form-input"
                        readOnly
                        value={modalMode === 'edit'
                          ? (selectedPurchase?.staff?.staffName || `Staff #${formData.staffID}`)
                          : (authService.getCurrentUser()?.username || 'No signed-in staff')}
                        title="The purchase is recorded under the signed-in user."
                      />
                    </div>
                  </div>

                  <div className="grid-2">
                    <div>
                      <label className="purchase-form-label">Payment Method *</label>
                      <select
                        className="purchase-form-select"
                        name="paymentMethod"
                        value={formData.paymentMethod}
                        onChange={handleInputChange}
                      >
                        <option value="Cash">Cash</option>
                        <option value="ACLEDA">ACLEDA</option>
                        <option value="ABA">ABA</option>
                        <option value="Credit Card">Credit Card</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', paddingTop: '1.5rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                        <input
                          type="checkbox"
                          name="isPay"
                          checked={formData.isPay}
                          onChange={handleInputChange}
                          style={{ width: '1.25rem', height: '1.25rem' }}
                        />
                        Mark as Paid
                      </label>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label className="purchase-form-label">Note</label>
                    <textarea
                      className="purchase-form-input"
                      name="note"
                      rows="2"
                      value={formData.note}
                      onChange={handleInputChange}
                      style={{ resize: 'vertical' }}
                    ></textarea>
                  </div>

                  <hr style={{ margin: '1.5rem 0', borderColor: '#e2e8f0' }} />

                  <h6 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem', color: '#0f172a' }}>Purchase Items *</h6>

                  <div className="grid-auto">
                    <div>
                      <label className="purchase-form-label">Product</label>
                      <select
                        className="purchase-form-select"
                        name="productID"
                        value={detailForm.productID}
                        onChange={handleDetailChange}
                      >
                        <option value="">Select Product</option>
                        {products.map(p => (
                          <option key={p.productID} value={p.productID}>
                            {p.productName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="purchase-form-label">Unit</label>
                      <select
                        className="purchase-form-select"
                        name="unit"
                        value={detailForm.unit}
                        onChange={handleDetailChange}
                      >
                        <option value="">Auto</option>
                        {(() => {
                          const selected = products.find(p => p.productID == detailForm.productID);
                          const units = (selected?.productUnits || []).filter(unit => unit.isActive !== false).map(unit => unit.unitName);
                          if (!units.length && selected?.packageUnit) units.push(selected.packageUnit);
                          if (selected?.stockUnit) units.push(selected.stockUnit);
                          return [...new Set(units)].map(unit => (
                            <option key={unit} value={unit}>{unit}</option>
                          ));
                        })()}
                      </select>
                    </div>
                    <div>
                      <label className="purchase-form-label">Qty</label>
                      <input
                        type="number"
                        className="purchase-form-input"
                        name="stockQuantity"
                        placeholder="Qty"
                        value={detailForm.stockQuantity}
                        onChange={handleDetailChange}
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="purchase-form-label">Unit Price</label>
                      <input
                        type="number"
                        step="0.01"
                        className="purchase-form-input"
                        name="price"
                        placeholder="Price"
                        value={detailForm.price}
                        onChange={handleDetailChange}
                        min="0"
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        className="purchase-btn-success"
                        onClick={addDetail}
                        style={{ height: '42px', width: '42px' }}
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>

                  {formData.details.length > 0 && (
                    <table className="purchase-table" style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', overflow: 'hidden' }}>
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Price</th>
                          <th>Total</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.details.map((detail, idx) => (
                          <tr key={idx}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{detail.productName || `Product ${detail.productID}`}</div>
                              {detail.unit && <small style={{ color: '#64748b' }}>Unit: {detail.unit}</small>}
                            </td>
                            <td>{detail.stockQuantity} {detail.unit || ''}</td>
                            <td>${detail.price.toFixed(2)}</td>
                            <td style={{ fontWeight: 600 }}>${(detail.stockQuantity * detail.price).toFixed(2)}</td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className="purchase-action-btn delete"
                                onClick={() => removeDetail(idx)}
                              >
                                <X size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th colSpan="3" style={{ textAlign: 'right', fontSize: '1rem', color: '#0f172a' }}>Grand Total:</th>
                          <th colSpan="2" style={{ fontSize: '1.125rem', color: '#2563eb' }}>
                            ${formData.details.reduce((sum, d) => sum + (d.stockQuantity * d.price), 0).toFixed(2)}
                          </th>
                        </tr>
                      </tfoot>
                    </table>
                  )}
                </div>
              )}
            </div>

            <div className="purchase-modal-footer">
              <button className="purchase-btn-secondary" onClick={closeModal}>
                {modalMode === 'view' ? 'Close' : 'Cancel'}
              </button>
              {modalMode !== 'view' && (
                <button
                  className="purchase-btn-primary"
                  disabled={loading || formData.details.length === 0}
                  onClick={handleSubmit}
                >
                  {loading ? 'Saving...' : modalMode === 'add' ? 'Create Purchase' : 'Update Purchase'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseManagement;
