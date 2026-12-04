import React, { useState, useEffect, useMemo } from 'react';
import { Eye, Edit2, Trash2, Plus, Search, Package, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import ApiConstants from '../api/constand.jsx';

// Common Khmer units used when creating a product. Unicode escapes keep these
// labels intact even when this source file is opened with a legacy encoding.
const BASE_STOCK_UNITS = [
    '\u178A\u1794',       // ដប
    '\u1780\u17C1\u17C7', // កេះ
    '\u1794\u17CA\u17C1', // ប៊េ
    '\u1780\u1789\u17D2\u1785\u1794\u17CB', // កញ្ចប់
    '\u1780\u1789\u17D2\u1785\u1794\u17CB\u178F\u17BC\u1785', // កញ្ចប់តូច
    '\u1780\u1789\u17D2\u1785\u1794\u17CB\u1792\u17C6', // កញ្ចប់ធំ
    '\u1790\u1784\u17CB\u178F\u17BC\u1785', // ថង់តូច
    '\u1790\u1784\u17CB\u1792\u17C6', // ថង់ធំ
    '\u1790\u1784\u17CB', // ថង់
    'pcs', 'g', 'kg', 'ml', 'L', 'meter'
];
const PACKAGE_UNITS = BASE_STOCK_UNITS;

const formatStockBreakdown = product => {
    let remaining = Math.max(0, Number(product.stockQuantity) || 0);
    const configured = (product.productUnits || []).filter(unit => unit.isActive !== false && Number(unit.conversionToBaseUnit) > 0);
    const units = configured.length ? configured : [
        ...(product.packageUnit && Number(product.unitsPerPackage) > 0 ? [{ unitName: product.packageUnit, conversionToBaseUnit: Number(product.unitsPerPackage) }] : []),
        { unitName: product.stockUnit || 'unit', conversionToBaseUnit: 1 }
    ];
    return units.sort((a, b) => Number(b.conversionToBaseUnit) - Number(a.conversionToBaseUnit)).map(unit => {
        const conversion = Number(unit.conversionToBaseUnit);
        const quantity = Math.floor(remaining / conversion);
        remaining -= quantity * conversion;
        return quantity ? `${quantity} ${unit.unitName}` : null;
    }).filter(Boolean).join(' · ') || `0 ${product.stockUnit || 'unit'}`;
};

// These fields intentionally live outside ProductManagement.  Defining a component
// inside the page creates a new component type on every state change, which makes
// React replace the input element and causes it to lose keyboard focus.
const ProductInput = ({ label, name, type = 'text', value, onChange, required, placeholder, step, min, colors, error }) => (
    <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 5, fontWeight: 600 }}>
            {label}{required && <span style={{ color: colors.red }}> *</span>}
        </div>
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} step={step} min={min} style={{
            width: '100%', padding: '10px 14px', background: colors.bg,
            border: `1px solid ${error ? colors.red : colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, outline: 'none',
        }} onFocus={e => e.target.style.borderColor = error ? colors.red : colors.accent} onBlur={e => e.target.style.borderColor = error ? colors.red : colors.border} />
        {error && <div style={{ color: colors.red, fontSize: 11, marginTop: 4 }}>{error}</div>}
    </div>
);

const ProductSelect = ({ label, name, value, onChange, options, required, colors, error }) => (
    <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 5, fontWeight: 600 }}>
            {label}{required && <span style={{ color: colors.red }}> *</span>}
        </div>
        <select name={name} value={value} onChange={onChange} style={{
            width: '100%', padding: '10px 14px', background: colors.bg,
            border: `1px solid ${error ? colors.red : colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, outline: 'none', cursor: 'pointer'
        }} onFocus={e => e.target.style.borderColor = error ? colors.red : colors.accent} onBlur={e => e.target.style.borderColor = error ? colors.red : colors.border}>
            <option value="">Select...</option>
            {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        {error && <div style={{ color: colors.red, fontSize: 11, marginTop: 4 }}>{error}</div>}
    </div>
);

const ProductManagement = () => {
    const { darkMode } = useOutletContext();
    const { t } = useLanguage();
    const { showToast } = useToast();
    const T = darkMode ? {
        bg: '#0f172a', surface: '#111827', card: '#1f2937', border: '#334155', accent: '#60a5fa', green: '#22c55e', red: '#ef4444', orange: '#f59e0b', text: '#f8fafc', textMuted: '#94a3b8', shadow: 'rgba(15, 23, 42, 0.45)'
    } : {
        bg: '#f8fafc', surface: '#ffffff', card: '#f1f5f9', border: '#e2e8f0', accent: '#2563eb', green: '#16a34a', red: '#dc2626', orange: '#d97706', text: '#0f172a', textMuted: '#64748b', shadow: 'rgba(15, 23, 42, 0.08)'
    };

    const [mode, setMode] = useState('list');
    const [editId, setEditId] = useState(null);
    const [viewProduct, setViewProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    
    const initialForm = {
        productName: '', description: '', price: '', stockQuantity: '',
        categoryID: '', brandID: '', isActive: true, imageFile: null,
        barcodeNumber: '', retailPrice: '', wholesalePrice: '', 
        stockUnit: '', packageUnit: '', unitsPerPackage: '',
        note: '', manufactureDate: '', expiryDate: '', productUnits: []
    };
    const [formData, setFormData] = useState(initialForm);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageErrors, setImageErrors] = useState({});
    
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    
    const [lowStockThreshold, setLowStockThreshold] = useState(10);
    const [notifications, setNotifications] = useState([]);

    const itemsPerPage = 10;
    
    const baseUrl = ApiConstants.getFullUrl(ApiConstants.producturl);
    const catUrl = ApiConstants.getFullUrl(ApiConstants.categoryurl);
    const brandUrl = ApiConstants.getFullUrl(ApiConstants.brandurl);
    const getImageUrl = ApiConstants.getImageUrl;

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchBrands();
    }, []);

    useEffect(() => {
        if (!products || products.length === 0) return;
        const lowStock = products.filter(p => p.stockQuantity <= lowStockThreshold && p.stockQuantity > 0);
        const outOfStock = products.filter(p => p.stockQuantity === 0);

        const newNotifications = [
            ...outOfStock.map(p => ({ id: `out-${p.productID}`, productName: p.productName, stock: 0, type: 'out', image: p.image })),
            ...lowStock.map(p => ({ id: `low-${p.productID}`, productName: p.productName, stock: p.stockQuantity, type: 'low', image: p.image }))
        ];
        setNotifications(newNotifications);
    }, [products, lowStockThreshold]);

    const dismissNotification = (id) => setNotifications(prev => prev.filter(n => n.id !== id));

    const fetchProducts = async () => {
        try {
            const res = await fetch(baseUrl);
            setProducts(await res.json());
        } catch (error) { console.error(error); }
    };
    const fetchCategories = async () => {
        try {
            const res = await fetch(catUrl);
            setCategories(await res.json());
        } catch (error) { console.error(error); }
    };
    const fetchBrands = async () => {
        try {
            const res = await fetch(brandUrl);
            setBrands(await res.json());
        } catch (error) { console.error(error); }
    };

    const handleImageError = (id) => setImageErrors(prev => ({ ...prev, [id]: true }));

    const resetForm = () => {
        setFormData(initialForm);
        setImagePreview(null);
        setErrors({});
        setEditId(null);
    };

    const handleAdd = () => { resetForm(); setMode('add'); };

    const handleView = async (id) => {
        try {
            const res = await fetch(`${baseUrl}/${id}`);
            setViewProduct(await res.json());
            setMode('view');
        } catch (error) { console.error(error); }
    };

    const handleEdit = async (id) => {
        setLoading(true);
        try {
            const res = await fetch(`${baseUrl}/${id}`);
            const data = await res.json();
            
            setFormData({
                productName: data.productName || '',
                description: data.description || '',
                price: data.price || '',
                stockQuantity: data.stockQuantity ?? '',
                categoryID: data.categoryID || '',
                brandID: data.brandID || '',
                isActive: data.isActive ?? true,
                imageFile: null,
                barcodeNumber: data.barcodeNumber || '',
                retailPrice: data.retailPrice || '',
                wholesalePrice: data.wholesalePrice || '',
                stockUnit: data.stockUnit || '',
                packageUnit: data.packageUnit || '',
                unitsPerPackage: data.unitsPerPackage || '',
                note: data.note || '',
                manufactureDate: data.manufactureDate ? data.manufactureDate.split('T')[0] : '',
                expiryDate: data.expiryDate ? data.expiryDate.split('T')[0] : '',
                productUnits: (data.productUnits?.length ? data.productUnits : [
                    { unitName: data.stockUnit || '', conversionToBaseUnit: 1, retailPrice: data.retailPrice || data.price || '', wholesalePrice: data.wholesalePrice || data.price || '', isDefaultSellingUnit: true },
                    ...(data.packageUnit && data.unitsPerPackage ? [{ unitName: data.packageUnit, conversionToBaseUnit: data.unitsPerPackage, retailPrice: data.wholesalePrice || data.price || '', wholesalePrice: data.wholesalePrice || data.price || '', isDefaultSellingUnit: false }] : [])
                ]).map(unit => ({ ...unit, unitName: unit.unitName || '', conversionToBaseUnit: unit.conversionToBaseUnit || 1 })),
            });
            if (data.image) setImagePreview(getImageUrl(data.image));
            setEditId(id);
            setMode('edit');
        } catch (error) { showToast('Failed to load product.', 'error'); }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this product?')) return;
        try {
            const res = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' });
            if (res.ok) fetchProducts();
            else showToast('Failed to delete product.', 'error');
        } catch (error) { console.error(error); }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => {
            const nextValue = type === 'checkbox' ? checked : value;
            if (name !== 'stockUnit') return { ...prev, [name]: nextValue };
            const units = prev.productUnits.map((unit, index) => index === 0 ? { ...unit, unitName: value, conversionToBaseUnit: 1 } : unit);
            return { ...prev, stockUnit: value, productUnits: units.length ? units : [{ unitName: value, conversionToBaseUnit: 1, retailPrice: '', wholesalePrice: '', isDefaultSellingUnit: true }] };
        });
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, imageFile: file }));
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const validateForm = () => {
        const errs = {};
        if (!formData.productName.trim()) errs.productName = 'Required';
        if (!formData.price || formData.price <= 0) errs.price = 'Required';
        if (formData.stockQuantity !== '' && formData.stockQuantity < 0) errs.stockQuantity = 'Cannot be negative';
        if (!formData.categoryID) errs.categoryID = 'Required';
        if (!formData.brandID) errs.brandID = 'Required';
        if (!formData.stockUnit) errs.stockUnit = 'Required';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);

        const fd = new FormData();
        fd.append('ProductName', formData.productName);
        fd.append('Description', formData.description);
        fd.append('Price', formData.price);
        // New products start at zero; purchases are responsible for adding stock.
        fd.append('StockQuantity', formData.stockQuantity === '' ? '0' : formData.stockQuantity);
        fd.append('CategoryID', formData.categoryID);
        fd.append('BrandID', formData.brandID);
        fd.append('IsActive', formData.isActive);
        
        if(formData.barcodeNumber) fd.append('BarcodeNumber', formData.barcodeNumber);
        if(formData.retailPrice) fd.append('RetailPrice', formData.retailPrice);
        if(formData.wholesalePrice) fd.append('WholesalePrice', formData.wholesalePrice);
        if(formData.stockUnit) fd.append('StockUnit', formData.stockUnit);
        if(formData.packageUnit) fd.append('PackageUnit', formData.packageUnit);
        if(formData.unitsPerPackage) fd.append('UnitsPerPackage', formData.unitsPerPackage);
        const configuredUnits = formData.productUnits.length ? formData.productUnits : [{
            unitName: formData.stockUnit, conversionToBaseUnit: 1, retailPrice: formData.retailPrice || formData.price || 0,
            wholesalePrice: formData.wholesalePrice || formData.price || 0, isDefaultSellingUnit: true, isActive: true
        }];
        // HTML number inputs store their values as strings. Send real JSON
        // numbers because the API deserializes these fields as decimals.
        fd.append('ProductUnitsJson', JSON.stringify(configuredUnits.map(unit => ({
            unitName: unit.unitName,
            conversionToBaseUnit: Number(unit.conversionToBaseUnit),
            retailPrice: Number(unit.retailPrice || 0),
            wholesalePrice: Number(unit.wholesalePrice || 0),
            isDefaultSellingUnit: Boolean(unit.isDefaultSellingUnit),
            isActive: unit.isActive !== false
        }))));
        if(formData.note) fd.append('Note', formData.note);
        if(formData.manufactureDate) fd.append('ManufactureDate', formData.manufactureDate);
        if(formData.expiryDate) fd.append('ExpiryDate', formData.expiryDate);

        if (formData.imageFile) fd.append('ImageFile', formData.imageFile);

        try {
            const url = mode === 'edit' ? `${baseUrl}/${editId}` : baseUrl;
            const res = await fetch(url, { method: mode === 'edit' ? 'PUT' : 'POST', body: fd });
            if (res.ok) {
                fetchProducts();
                setMode('list');
                resetForm();
                showToast(mode === 'edit' ? t.productUpdated : t.productAdded);
            } else {
                let message = t.operationFailed;
                try {
                    const error = await res.json();
                    message = error.message || error.title || Object.values(error.errors || {}).flat().join(' ') || message;
                } catch {
                    // The server did not provide a JSON error message.
                }
                showToast(message, 'error');
            }
        } catch (error) { showToast('Error saving product.', 'error'); }
        setLoading(false);
    };

    const getCategoryName = (id) => categories.find(c => c.categoryID == id)?.categoryName || 'N/A';
    const getBrandName = (id) => brands.find(b => b.brandID == id)?.brandName || 'N/A';

    const filteredProducts = useMemo(() => products.filter(p => p && (
        p.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcodeNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getCategoryName(p.categoryID).toLowerCase().includes(searchTerm.toLowerCase())
    )), [products, categories, searchTerm]);

    const idxLast = currentPage * itemsPerPage;
    const idxFirst = idxLast - itemsPerPage;
    const currentProds = filteredProducts.slice(idxFirst, idxLast);
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

    const fmt = n => `$${parseFloat(n || 0).toFixed(2)}`;

    // Keep a legacy value visible while editing, even if it was not one of the
    // new recommended options.
    const toUnitOptions = (units, selectedUnit) => [...new Set(selectedUnit ? [selectedUnit, ...units] : units)]
        .map(unit => ({ value: unit, label: unit }));
    const baseStockUnitOptions = toUnitOptions(BASE_STOCK_UNITS, formData.stockUnit);
    const sellingUnitOptions = (selectedUnit, index) => {
        const unitsSelectedElsewhere = formData.productUnits
            .filter((_, unitIndex) => unitIndex !== index)
            .map(unit => unit.unitName);
        return toUnitOptions(
            BASE_STOCK_UNITS.filter(unit => unit === selectedUnit || !unitsSelectedElsewhere.includes(unit)),
            selectedUnit
        );
    };
    const packageUnitOptions = toUnitOptions(PACKAGE_UNITS, formData.packageUnit);
    const packageExplanation = formData.stockUnit && formData.packageUnit && Number(formData.unitsPerPackage) > 0
        ? `1 ${formData.packageUnit} = ${formData.unitsPerPackage} ${formData.stockUnit}`
        : null;
    const updateProductUnit = (index, field, value) => setFormData(prev => ({
        ...prev,
        productUnits: prev.productUnits.map((unit, unitIndex) => unitIndex === index ? { ...unit, [field]: field === 'isDefaultSellingUnit' ? value : value } : (field === 'isDefaultSellingUnit' && value ? { ...unit, isDefaultSellingUnit: false } : unit))
    }));
    const addProductUnit = () => setFormData(prev => ({ ...prev, productUnits: [...prev.productUnits, { unitName: '', conversionToBaseUnit: '', retailPrice: '', wholesalePrice: '', isDefaultSellingUnit: false, isActive: true }] }));
    const removeProductUnit = index => setFormData(prev => ({ ...prev, productUnits: prev.productUnits.filter((_, unitIndex) => unitIndex !== index) }));

    return (
        <div style={{ minHeight: '100vh', padding: '24px', transition: 'background 0.3s', background: darkMode ? '#0f172a' : '#f8fafc' }}>
            <div style={{ maxWidth: 1400, margin: '0 auto' }}>
                {mode === 'list' && (
                    <div style={{ background: T.surface, borderRadius: 12, padding: '24px', border: `1px solid ${T.border}`, boxShadow: T.shadow }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Package size={24} color={T.accent} />
                                <h1 style={{ fontSize: 24, fontWeight: 700, color: T.text, margin: 0 }}>{t.productManagement}</h1>
                            </div>
                            <button onClick={handleAdd} style={{ padding: '10px 20px', background: T.accent, color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
                                <Plus size={18} /> Add Product
                            </button>
                        </div>

                        <div style={{ position: 'relative', marginBottom: 20, maxWidth: 400 }}>
                            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: T.textMuted }} />
                            <input type="text" placeholder={t.searchProducts} value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                                style={{ width: '100%', padding: '10px 14px 10px 38px', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14, outline: 'none' }} />
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${T.border}` }}>
                                        {[t.image, t.productName, t.category, t.stock, t.retail, t.wholesale, t.status, t.actions].map(h => (
                                            <th key={h} style={{ padding: '12px 16px', textAlign: h === 'Actions' ? 'center' : 'left', fontSize: 12, fontWeight: 600, color: T.textMuted, textTransform: 'uppercase' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentProds.length === 0 ? (
                                        <tr><td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: T.textMuted }}>No products found</td></tr>
                                    ) : currentProds.map(p => (
                                        <tr key={p.productID} style={{ borderBottom: `1px solid ${T.border}` }}>
                                            <td style={{ padding: '12px 16px' }}>
                                                {p.image && !imageErrors[`prod-${p.productID}`] ? (
                                                    <img src={getImageUrl(p.image)} alt="img" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 8, border: `1px solid ${T.border}` }} onError={() => handleImageError(`prod-${p.productID}`)} />
                                                ) : <div style={{ width: 48, height: 48, background: T.bg, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${T.border}` }}><ImageIcon size={20} color={T.textMuted} /></div>}
                                            </td>
                                            <td style={{ padding: '12px 16px', color: T.text, fontWeight: 500 }}>
                                                <div style={{ fontSize: 14 }}>{p.productName}</div>
                                                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>{p.barcodeNumber}</div>
                                            </td>
                                            <td style={{ padding: '12px 16px', color: T.textMuted, fontSize: 13 }}>{getCategoryName(p.categoryID)}<br/>{getBrandName(p.brandID)}</td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <div style={{ fontSize: 14, color: T.text, fontWeight: 600 }}>{p.stockQuantity} {p.stockUnit}</div>
                                                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 3 }}>Equivalent: {formatStockBreakdown(p)}</div>
                                            </td>
                                            <td style={{ padding: '12px 16px', color: T.green, fontSize: 14, fontWeight: 600 }}>{fmt(p.retailPrice || p.price)}</td>
                                            <td style={{ padding: '12px 16px', color: T.orange, fontSize: 14, fontWeight: 600 }}>{fmt(p.wholesalePrice || p.price)}</td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: p.isActive ? `${T.green}20` : `${T.textMuted}20`, color: p.isActive ? T.green : T.textMuted }}>{p.isActive ? t.active : t.inactive}</span>
                                            </td>
                                            <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                                                    <button onClick={() => handleView(p.productID)} style={{ background: `${T.accent}15`, color: T.accent, border: 'none', padding: 8, borderRadius: 6, cursor: 'pointer' }}><Eye size={16} /></button>
                                                    <button onClick={() => handleEdit(p.productID)} style={{ background: `${T.green}15`, color: T.green, border: 'none', padding: 8, borderRadius: 6, cursor: 'pointer' }}><Edit2 size={16} /></button>
                                                    <button onClick={() => handleDelete(p.productID)} style={{ background: `${T.red}15`, color: T.red, border: 'none', padding: 8, borderRadius: 6, cursor: 'pointer' }}><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
                            <span style={{ color: T.textMuted, fontSize: 14 }}>Showing {idxFirst + 1} to {Math.min(idxLast, filteredProducts.length)} of {filteredProducts.length}</span>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1} style={{ padding: '8px 16px', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: currentPage === 1 ? T.textMuted : T.text, cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: 14 }}>Prev</button>
                                <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} style={{ padding: '8px 16px', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: currentPage === totalPages ? T.textMuted : T.text, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: 14 }}>Next</button>
                            </div>
                        </div>
                    </div>
                )}

                {(mode === 'add' || mode === 'edit') && (
                    <div style={{ background: T.surface, borderRadius: 12, padding: '32px', border: `1px solid ${T.border}`, boxShadow: T.shadow }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                            <button onClick={() => setMode('list')} style={{ padding: 8, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, cursor: 'pointer', color: T.text, display: 'flex' }}><ArrowLeft size={20} /></button>
                            <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, margin: 0 }}>{mode === 'edit' ? 'Edit Product' : 'Add New Product'}</h2>
                        </div>

                        {loading && mode === 'edit' ? <div style={{ textAlign: 'center', padding: 40, color: T.textMuted }}>Loading...</div> : (
                            <form onSubmit={handleSubmit}>
                                {/* Basic Information */}
                                <div style={{ marginBottom: 32 }}>
                                    <h3 style={{ fontSize: 16, color: T.text, marginBottom: 16, borderBottom: `1px solid ${T.border}`, paddingBottom: 8 }}>Basic Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                        <ProductInput label={t.productName} name="productName" value={formData.productName} onChange={handleInputChange} required colors={T} error={errors.productName} />
                                        <ProductInput label="Barcode Number" name="barcodeNumber" value={formData.barcodeNumber} onChange={handleInputChange} colors={T} error={errors.barcodeNumber} />
                                        <ProductSelect label={t.category} name="categoryID" value={formData.categoryID} onChange={handleInputChange} options={categories.map(c => ({ value: c.categoryID, label: c.categoryName }))} required colors={T} error={errors.categoryID} />
                                        <ProductSelect label={t.brand} name="brandID" value={formData.brandID} onChange={handleInputChange} options={brands.map(b => ({ value: b.brandID, label: b.brandName }))} required colors={T} error={errors.brandID} />
                                    </div>
                                    <ProductInput label={t.description} name="description" value={formData.description} onChange={handleInputChange} colors={T} error={errors.description} />
                                    <ProductInput label="Internal Note" name="note" value={formData.note} onChange={handleInputChange} colors={T} error={errors.note} />
                                </div>

                                {/* Inventory */}
                                <div style={{ marginBottom: 32 }}>
                                    <h3 style={{ fontSize: 16, color: T.text, marginBottom: 16, borderBottom: `1px solid ${T.border}`, paddingBottom: 8 }}>Inventory Configuration</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                        <ProductInput label="Total Stock Quantity" name="stockQuantity" type="number" min="0" step="0.01" value={formData.stockQuantity} onChange={handleInputChange} colors={T} error={errors.stockQuantity} />
                                        <ProductSelect label="Smallest Sellable / Tracking Unit" name="stockUnit" value={formData.stockUnit} onChange={handleInputChange} options={baseStockUnitOptions} required colors={T} error={errors.stockUnit} />
                                    </div>
                                    <div style={{ marginTop: 8, border: `1px solid ${T.border}`, borderRadius: 8, overflowX: 'auto' }}>
                                        <div style={{ padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${T.border}` }}>
                                            <div><b style={{ color: T.text }}>Selling units</b><div style={{ fontSize: 12, color: T.textMuted, marginTop: 3 }}>Add as many package levels as needed. Conversion is always to the smallest unit.</div></div>
                                            <button type="button" onClick={addProductUnit} style={{ padding: '7px 10px', background: T.accent, color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>+ Add unit</button>
                                        </div>
                                        <table style={{ width: '100%', minWidth: 760, borderCollapse: 'collapse' }}>
                                            <thead><tr>{['Selling unit', 'Base units', 'Retail price', 'Wholesale price', 'Default', ''].map(label => <th key={label} style={{ padding: '9px 10px', color: T.textMuted, fontSize: 11, textAlign: 'left' }}>{label}</th>)}</tr></thead>
                                            <tbody>
                                                {formData.productUnits.map((unit, index) => <tr key={index} style={{ borderTop: `1px solid ${T.border}` }}>
                                                    <td style={{ padding: 8 }}><select value={unit.unitName} disabled={index === 0} onChange={e => updateProductUnit(index, 'unitName', e.target.value)} style={{ width: '100%', padding: 8, border: `1px solid ${T.border}`, borderRadius: 6, background: T.bg, color: T.text, cursor: index === 0 ? 'not-allowed' : 'pointer' }}>
                                                        <option value="">{index === 0 ? 'Smallest unit' : 'Select unit...'}</option>
                                                        {sellingUnitOptions(unit.unitName, index).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                                                    </select></td>
                                                    <td style={{ padding: 8 }}><input type="number" min="0.000001" step="any" value={unit.conversionToBaseUnit} disabled={index === 0} onChange={e => updateProductUnit(index, 'conversionToBaseUnit', e.target.value)} style={{ width: 110, padding: 8, border: `1px solid ${T.border}`, borderRadius: 6, background: T.bg, color: T.text }} /></td>
                                                    <td style={{ padding: 8 }}><input type="number" min="0" step="0.01" value={unit.retailPrice} onChange={e => updateProductUnit(index, 'retailPrice', e.target.value)} style={{ width: 110, padding: 8, border: `1px solid ${T.border}`, borderRadius: 6, background: T.bg, color: T.text }} /></td>
                                                    <td style={{ padding: 8 }}><input type="number" min="0" step="0.01" value={unit.wholesalePrice} onChange={e => updateProductUnit(index, 'wholesalePrice', e.target.value)} style={{ width: 110, padding: 8, border: `1px solid ${T.border}`, borderRadius: 6, background: T.bg, color: T.text }} /></td>
                                                    <td style={{ padding: 8, textAlign: 'center' }}><input type="radio" name="defaultSellingUnit" checked={Boolean(unit.isDefaultSellingUnit)} onChange={e => updateProductUnit(index, 'isDefaultSellingUnit', e.target.checked)} /></td>
                                                    <td style={{ padding: 8 }}><button type="button" disabled={index === 0} onClick={() => removeProductUnit(index)} title="Remove unit" style={{ color: index === 0 ? T.textMuted : T.red, background: 'none', border: 'none', cursor: index === 0 ? 'not-allowed' : 'pointer' }}><X size={17} /></button></td>
                                                </tr>)}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Pricing */}
                                <div style={{ marginBottom: 32 }}>
                                    <h3 style={{ fontSize: 16, color: T.text, marginBottom: 16, borderBottom: `1px solid ${T.border}`, paddingBottom: 8 }}>Pricing Configuration</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                                        <ProductInput label="Default Price (Required)" name="price" type="number" step="0.01" min="0" value={formData.price} onChange={handleInputChange} required colors={T} error={errors.price} />
                                        <ProductInput label="Retail Price (per Stock Unit)" name="retailPrice" type="number" step="0.01" min="0" value={formData.retailPrice} onChange={handleInputChange} colors={T} error={errors.retailPrice} />
                                        <ProductInput label="Wholesale Price (per Package Unit)" name="wholesalePrice" type="number" step="0.01" min="0" value={formData.wholesalePrice} onChange={handleInputChange} colors={T} error={errors.wholesalePrice} />
                                    </div>
                                </div>

                                {/* Dates & Image */}
                                <div style={{ marginBottom: 32 }}>
                                    <h3 style={{ fontSize: 16, color: T.text, marginBottom: 16, borderBottom: `1px solid ${T.border}`, paddingBottom: 8 }}>Additional Information</h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                        <ProductInput label="Manufacture Date" name="manufactureDate" type="date" value={formData.manufactureDate} onChange={handleInputChange} colors={T} error={errors.manufactureDate} />
                                        <ProductInput label="Expiry Date" name="expiryDate" type="date" value={formData.expiryDate} onChange={handleInputChange} colors={T} error={errors.expiryDate} />
                                    </div>
                                    <div style={{ marginBottom: 16 }}>
                                        <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 5, fontWeight: 600 }}>Product Image</div>
                                        <input type="file" accept="image/*" onChange={handleImageChange} style={{ width: '100%', padding: '10px', background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, color: T.text, fontSize: 14 }} />
                                        {imagePreview && <img src={imagePreview} alt="preview" style={{ marginTop: 12, width: 120, height: 120, objectFit: 'cover', borderRadius: 8, border: `1px solid ${T.border}` }} />}
                                    </div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                                        <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} style={{ width: 18, height: 18 }} />
                                        <span style={{ color: T.text, fontWeight: 600, fontSize: 14 }}>Product is Active</span>
                                    </label>
                                </div>

                                <div style={{ display: 'flex', gap: 12, marginTop: 32, borderTop: `1px solid ${T.border}`, paddingTop: 24 }}>
                                    <button type="submit" disabled={loading} style={{ flex: 1, padding: 14, background: loading ? T.border : T.accent, color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer' }}>
                                        {loading ? 'Saving...' : (mode === 'edit' ? 'Update Product' : 'Add Product')}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}

                {mode === 'view' && viewProduct && (
                    <div style={{ background: T.surface, borderRadius: 12, padding: '32px', border: `1px solid ${T.border}`, boxShadow: T.shadow }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
                            <button onClick={() => setMode('list')} style={{ padding: 8, background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, cursor: 'pointer', color: T.text, display: 'flex' }}><ArrowLeft size={20} /></button>
                            <div>
                                <h2 style={{ fontSize: 24, fontWeight: 700, color: T.text, margin: 0 }}>{viewProduct.productName}</h2>
                                <div style={{ color: T.textMuted, fontSize: 13, marginTop: 4 }}>{viewProduct.barcodeNumber || 'No barcode'}</div>
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
                            {[
                                ['Stock', `${viewProduct.stockQuantity} ${viewProduct.stockUnit || ''}`],
                                ['Stock breakdown', formatStockBreakdown(viewProduct)],
                                ['Retail price', fmt(viewProduct.retailPrice || viewProduct.price)],
                                ['Wholesale price', fmt(viewProduct.wholesalePrice || viewProduct.price)],
                            ].map(([label, value]) => <div key={label} style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 16 }}>
                                <div style={{ color: T.textMuted, fontSize: 12, marginBottom: 6 }}>{label}</div>
                                <div style={{ color: T.text, fontSize: 16, fontWeight: 700 }}>{value}</div>
                            </div>)}
                        </div>

                        <h3 style={{ color: T.text, fontSize: 16, marginBottom: 12 }}>Selling units</h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse', border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
                            <thead><tr style={{ background: T.bg }}>{['Unit', 'Smallest units', 'Retail price', 'Wholesale price'].map(label => <th key={label} style={{ padding: 12, color: T.textMuted, fontSize: 12, textAlign: 'left' }}>{label}</th>)}</tr></thead>
                            <tbody>{(viewProduct.productUnits?.length ? viewProduct.productUnits : [{ unitName: viewProduct.stockUnit, conversionToBaseUnit: 1, retailPrice: viewProduct.retailPrice || viewProduct.price, wholesalePrice: viewProduct.wholesalePrice || viewProduct.price }])
                                .filter(unit => unit.isActive !== false)
                                .sort((a, b) => Number(a.conversionToBaseUnit) - Number(b.conversionToBaseUnit))
                                .map(unit => <tr key={unit.productUnitID || unit.unitName} style={{ borderTop: `1px solid ${T.border}` }}>
                                    <td style={{ padding: 12, color: T.text }}>{unit.unitName}</td>
                                    <td style={{ padding: 12, color: T.text }}>{unit.conversionToBaseUnit}</td>
                                    <td style={{ padding: 12, color: T.green }}>{fmt(unit.retailPrice)}</td>
                                    <td style={{ padding: 12, color: T.orange }}>{fmt(unit.wholesalePrice)}</td>
                                </tr>)}</tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductManagement;
