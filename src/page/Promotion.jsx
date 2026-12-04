import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Eye, ArrowLeft, X, Tag, Percent, Gift, Calendar } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import ApiConstants from '../api/constand.jsx';
import './Promotion.css';

const API_BASE_URL = ApiConstants.apiurl;

const khmerFontStyle = {
    fontFamily: '"Khmer OS Battambang", "Khmer OS", "Noto Sans Khmer", sans-serif',
};

const promotionText = {
    en: {
        management: 'Promotions Management', subtitle: 'Create and manage promotional offers', newPromotion: 'New Promotion', search: 'Search promotions by name...',
        promotionName: 'Promotion Name', discountType: 'Discount Type', discount: 'Discount', applyTo: 'Apply To', startDate: 'Start Date', endDate: 'End Date', status: 'Status', actions: 'Actions', noPromotions: 'No promotions found',
        create: 'Create New Promotion', edit: 'Edit Promotion', details: 'Promotion Details', discountValue: 'Discount Value', active: 'Promotion is Active', createPromotion: 'Create Promotion', updatePromotion: 'Update Promotion', back: 'Back', view: 'Promotion Details', scheduled: 'Scheduled', expired: 'Expired', inactive: 'Inactive', activeStatus: 'Active'
    },
    km: {
        management: 'គ្រប់គ្រងប្រូម៉ូសិន', subtitle: 'បង្កើត និងគ្រប់គ្រងការផ្តល់ជូនពិសេស', newPromotion: 'បន្ថែមប្រូម៉ូសិន', search: 'ស្វែងរកប្រូម៉ូសិនតាមឈ្មោះ...',
        promotionName: 'ឈ្មោះប្រូម៉ូសិន', discountType: 'ប្រភេទបញ្ចុះតម្លៃ', discount: 'បញ្ចុះតម្លៃ', applyTo: 'អនុវត្តចំពោះ', startDate: 'ថ្ងៃចាប់ផ្តើម', endDate: 'ថ្ងៃបញ្ចប់', status: 'ស្ថានភាព', actions: 'សកម្មភាព', noPromotions: 'មិនមានប្រូម៉ូសិន',
        create: 'បង្កើតប្រូម៉ូសិនថ្មី', edit: 'កែសម្រួលប្រូម៉ូសិន', details: 'ព័ត៌មានប្រូម៉ូសិន', discountValue: 'តម្លៃបញ្ចុះតម្លៃ', active: 'ប្រូម៉ូសិនកំពុងសកម្ម', createPromotion: 'បង្កើតប្រូម៉ូសិន', updatePromotion: 'ធ្វើបច្ចុប្បន្នភាពប្រូម៉ូសិន', back: 'ត្រឡប់ក្រោយ', view: 'ព័ត៌មានប្រូម៉ូសិន', scheduled: 'បានកំណត់ពេល', expired: 'ផុតកំណត់', inactive: 'មិនសកម្ម', activeStatus: 'សកម្ម'
    }
};

const usePromotionText = () => {
    const { language } = useLanguage();
    return promotionText[language] || promotionText.en;
};

const PromotionApp = () => {
    const { darkMode } = useOutletContext();
    const [currentPage, setCurrentPage] = useState('list');
    const [selectedPromotionId, setSelectedPromotionId] = useState(null);

    const navigateToList = () => {
        setCurrentPage('list');
        setSelectedPromotionId(null);
    };

    const navigateToAdd = () => {
        setCurrentPage('add');
        setSelectedPromotionId(null);
    };

    const navigateToEdit = (id) => {
        setCurrentPage('edit');
        setSelectedPromotionId(id);
    };

    const navigateToView = (id) => {
        setCurrentPage('view');
        setSelectedPromotionId(id);
    };

    return (
        <div className={`promotions-page ${darkMode ? 'dark' : 'light'}`}>
            {currentPage === 'list' && (
                <PromotionList
                    onAdd={navigateToAdd}
                    onEdit={navigateToEdit}
                    onView={navigateToView}
                />
            )}
            {currentPage === 'add' && (
                <PromotionAddEdit mode="add" onBack={navigateToList} />
            )}
            {currentPage === 'edit' && (
                <PromotionAddEdit mode="edit" promotionId={selectedPromotionId} onBack={navigateToList} />
            )}
            {currentPage === 'view' && (
                <PromotionView promotionId={selectedPromotionId} onBack={navigateToList} onEdit={navigateToEdit} />
            )}
        </div>
    );
};

const PromotionList = ({ onAdd, onEdit, onView }) => {
    const [promotions, setPromotions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        fetchPromotions();
    }, []);

    const fetchPromotions = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/Promotion`);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            setPromotions(data);
        } catch (error) {
            console.error('❌ Error fetching promotions:', error);
            showAlert('Failed to fetch promotions', 'danger');
        }
        setLoading(false);
    };

    const showAlert = (message, type = 'success') => {
        setAlert({ show: true, message, type });
        setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this promotion?')) return;

        try {
            const response = await fetch(`${API_BASE_URL}/Promotion/${id}`, { method: 'DELETE' });
            if (response.ok) {
                showAlert('Promotion deleted successfully', 'success');
                fetchPromotions();
            } else {
                showAlert('Delete failed', 'danger');
            }
        } catch (error) {
            showAlert('Network error occurred', 'danger');
        }
    };

    const getDiscountDisplay = (promotion) => {
        if (promotion.discountType === 'percent') {
            return `${promotion.discountValue}%`;
        } else if (promotion.discountType === 'fixed') {
            return `$${promotion.discountValue}`;
        } else if (promotion.discountType === 'buy_x_get_y') {
            return `Buy ${promotion.buyQty} Get ${promotion.freeQty}`;
        }
        return 'N/A';
    };

    const getStatusBadge = (promotion) => {
        const now = new Date();
        const startDate = new Date(promotion.startDate);
        const endDate = new Date(promotion.endDate);

        if (!promotion.isActive) {
            return { text: 'Inactive', color: '#6c757d' };
        }
        if (now < startDate) {
            return { text: 'Scheduled', color: '#0dcaf0' };
        }
        if (now > endDate) {
            return { text: 'Expired', color: '#dc3545' };
        }
        return { text: 'Active', color: '#198754' };
    };

    const filteredPromotions = promotions.filter((promo) =>
        promo.promotionName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {alert.show && (
                <div
                    style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        zIndex: 9999,
                        minWidth: '300px',
                        padding: '15px',
                        borderRadius: '8px',
                        backgroundColor: alert.type === 'success' ? '#d4edda' : '#f8d7da',
                        color: alert.type === 'success' ? '#155724' : '#721c24',
                        border: `1px solid ${alert.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                >
                    {alert.message}
                </div>
            )}

            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    marginBottom: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '24px',
                    }}
                >
                    <div>
                        <h2
                            style={{
                                margin: '0 0 8px 0',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                            }}
                        >
                            <Tag size={32} color="#0d6efd" />
                            Promotions Management
                        </h2>
                        <p style={{ margin: 0, color: '#6c757d' }}>Create and manage promotional offers</p>
                    </div>
                    <button
                        onClick={onAdd}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#0d6efd',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '16px',
                            fontWeight: '500',
                        }}
                    >
                        <Plus size={20} />
                        New Promotion
                    </button>
                </div>

                <div style={{ position: 'relative' }}>
                    <Search
                        size={20}
                        style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#6c757d',
                        }}
                    />
                    <input
                        type="text"
                        placeholder="Search promotions by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '12px 12px 12px 44px',
                            border: '1px solid #dee2e6',
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                        }}
                    />
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                    <div
                        style={{
                            width: '48px',
                            height: '48px',
                            border: '4px solid #f3f3f3',
                            borderTop: '4px solid #0d6efd',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                            margin: '0 auto',
                        }}
                    />
                </div>
            ) : (
                <div
                    style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                >
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        Promotion Name
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        Discount Type
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        Discount
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        Apply To
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        Start Date
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        End Date
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'left', fontWeight: '600', color: '#495057' }}>
                                        Status
                                    </th>
                                    <th style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: '#495057' }}>
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPromotions.map((promo) => {
                                    const status = getStatusBadge(promo);
                                    return (
                                        <tr key={promo.promotionID} style={{ borderBottom: '1px solid #dee2e6' }}>
                                            <td style={{ padding: '16px', fontWeight: '600', color: '#0d6efd', ...khmerFontStyle }}>
                                                {promo.promotionName}
                                            </td>
                                            <td style={{ padding: '16px', ...khmerFontStyle }}>
                                                <span
                                                    style={{
                                                        padding: '4px 12px',
                                                        backgroundColor: '#e7f3ff',
                                                        color: '#0d6efd',
                                                        borderRadius: '12px',
                                                        fontSize: '13px',
                                                        fontWeight: '500',
                                                    }}
                                                >
                                                    {promo.discountType}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px', fontWeight: '600', ...khmerFontStyle }}>
                                                {getDiscountDisplay(promo)}
                                            </td>
                                            <td style={{ padding: '16px', ...khmerFontStyle }}>
                                                <span
                                                    style={{
                                                        padding: '4px 12px',
                                                        backgroundColor: '#fff3cd',
                                                        color: '#664d03',
                                                        borderRadius: '12px',
                                                        fontSize: '13px',
                                                        fontWeight: '500',
                                                    }}
                                                >
                                                    {promo.applyTo}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px', color: '#6c757d', ...khmerFontStyle }}>
                                                {new Date(promo.startDate).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '16px', color: '#6c757d', ...khmerFontStyle }}>
                                                {new Date(promo.endDate).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <span
                                                    style={{
                                                        padding: '6px 12px',
                                                        backgroundColor: `${status.color}20`,
                                                        color: status.color,
                                                        borderRadius: '12px',
                                                        fontSize: '13px',
                                                        fontWeight: '500',
                                                    }}
                                                >
                                                    {status.text}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                                    <button
                                                        onClick={() => onView(promo.promotionID)}
                                                        style={{
                                                            padding: '8px 12px',
                                                            border: '1px solid #0d6efd',
                                                            backgroundColor: 'transparent',
                                                            color: '#0d6efd',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                        }}
                                                        title="View"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => onEdit(promo.promotionID)}
                                                        style={{
                                                            padding: '8px 12px',
                                                            border: '1px solid #198754',
                                                            backgroundColor: 'transparent',
                                                            color: '#198754',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                        }}
                                                        title="Edit"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(promo.promotionID)}
                                                        style={{
                                                            padding: '8px 12px',
                                                            border: '1px solid #dc3545',
                                                            backgroundColor: 'transparent',
                                                            color: '#dc3545',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                        }}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {filteredPromotions.length === 0 && (
                                    <tr>
                                        <td colSpan="8" style={{ padding: '40px', textAlign: 'center', color: '#6c757d' }}>
                                            No promotions found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

const PromotionAddEdit = ({ mode, promotionId, onBack }) => {
    const [formData, setFormData] = useState({
        promotionName: '',
        discountType: 'percent',
        discountValue: '',
        buyQty: '',
        freeQty: '',
        startDate: '',
        endDate: '',
        isActive: true,
        applyTo: 'all',
        itemIDs: [],
        categoryIDs: [],
        brandIDs: [],
    });

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [selectedTargets, setSelectedTargets] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchBrands();
        if (mode === 'edit' && promotionId) {
            fetchPromotionData();
        }
    }, [mode, promotionId]);

    const fetchPromotionData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/Promotion/${promotionId}`);
            const data = await response.json();

            setFormData({
                promotionName: data.promotionName || '',
                discountType: data.discountType || 'percent',
                discountValue: data.discountValue || '',
                buyQty: data.buyQty || '',
                freeQty: data.freeQty || '',
                startDate: data.startDate ? data.startDate.split('T')[0] : '',
                endDate: data.endDate ? data.endDate.split('T')[0] : '',
                isActive: data.isActive,
                applyTo: data.applyTo || 'all',
            });

            // Extract target IDs from PromotionTargets
            if (data.promotionTargets && data.promotionTargets.length > 0) {
                const targets = data.promotionTargets.map(pt => {
                    if (pt.itemID) return pt.itemID;
                    if (pt.categoryID) return pt.categoryID;
                    if (pt.brandID) return pt.brandID;
                    return null;
                }).filter(id => id !== null);
                setSelectedTargets(targets);
            }
        } catch (error) {
            console.error('❌ Error loading promotion:', error);
            showAlert('Failed to load promotion data', 'danger');
        }
        setLoading(false);
    };

    const fetchProducts = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/Product`);
            const data = await response.json();
            setProducts(data);
        } catch (error) {
            console.error('Failed to fetch products', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/Category`);
            const data = await response.json();
            setCategories(data);
        } catch (error) {
            console.error('Failed to fetch categories', error);
        }
    };

    const fetchBrands = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/Brand`);
            const data = await response.json();
            setBrands(data);
        } catch (error) {
            console.error('Failed to fetch brands', error);
        }
    };

    const showAlert = (message, type = 'success') => {
        setAlert({ show: true, message, type });
        setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleTargetSelection = (id) => {
        if (selectedTargets.includes(id)) {
            setSelectedTargets(selectedTargets.filter(tid => tid !== id));
        } else {
            setSelectedTargets([...selectedTargets, id]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Validate based on applyTo
        if (formData.applyTo !== 'all' && selectedTargets.length === 0) {
            showAlert(`Please select at least one ${formData.applyTo}`, 'danger');
            setLoading(false);
            return;
        }

        const payload = {
            PromotionName: formData.promotionName,
            DiscountType: formData.discountType,
            DiscountValue: formData.discountType !== 'buy_x_get_y' ? parseFloat(formData.discountValue) : null,
            BuyQty: formData.discountType === 'buy_x_get_y' ? parseInt(formData.buyQty) : null,
            FreeQty: formData.discountType === 'buy_x_get_y' ? parseInt(formData.freeQty) : null,
            StartDate: formData.startDate,
            EndDate: formData.endDate,
            IsActive: formData.isActive,
            ApplyTo: formData.applyTo,
            ItemIDs: formData.applyTo === 'item' ? selectedTargets : [],
            CategoryIDs: formData.applyTo === 'category' ? selectedTargets : [],
            BrandIDs: formData.applyTo === 'brand' ? selectedTargets : [],
        };

        try {
            const url = mode === 'add' ? `${API_BASE_URL}/Promotion` : `${API_BASE_URL}/Promotion/${promotionId}`;
            const method = mode === 'add' ? 'POST' : 'PUT';

            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (response.ok) {
                showAlert(result.message || 'Promotion saved successfully', 'success');
                setTimeout(() => onBack(), 1500);
            } else {
                showAlert(result.message || 'Operation failed', 'danger');
            }
        } catch (error) {
            console.error('❌ Error saving promotion:', error);
            showAlert('Network error occurred', 'danger');
        }
        setLoading(false);
    };

    const getTargetList = () => {
        if (formData.applyTo === 'item') return products;
        if (formData.applyTo === 'category') return categories;
        if (formData.applyTo === 'brand') return brands;
        return [];
    };

    const getTargetName = (item) => {
        if (formData.applyTo === 'item') return item.productName;
        if (formData.applyTo === 'category') return item.categoryName;
        if (formData.applyTo === 'brand') return item.brandName;
        return '';
    };

    const getTargetId = (item) => {
        if (formData.applyTo === 'item') return item.productID;
        if (formData.applyTo === 'category') return item.categoryID;
        if (formData.applyTo === 'brand') return item.brandID;
        return null;
    };

    if (loading && mode === 'edit') {
        return (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div
                    style={{
                        width: '48px',
                        height: '48px',
                        border: '4px solid #f3f3f3',
                        borderTop: '4px solid #0d6efd',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto',
                    }}
                />
                <p style={{ marginTop: '20px', color: '#6c757d' }}>Loading promotion data...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            {alert.show && (
                <div
                    style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        zIndex: 9999,
                        minWidth: '300px',
                        padding: '15px',
                        borderRadius: '8px',
                        backgroundColor: alert.type === 'success' ? '#d4edda' : '#f8d7da',
                        color: alert.type === 'success' ? '#155724' : '#721c24',
                        border: `1px solid ${alert.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    }}
                >
                    {alert.message}
                </div>
            )}

            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    marginBottom: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button
                            onClick={onBack}
                            style={{
                                padding: '8px',
                                backgroundColor: '#f8f9fa',
                                border: '1px solid #dee2e6',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <h3 style={{ margin: 0 }}>{mode === 'add' ? 'Create New Promotion' : 'Edit Promotion'}</h3>
                    </div>
                    <button
                        onClick={onBack}
                        style={{
                            padding: '8px',
                            backgroundColor: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                        }}
                    >
                        <X size={24} />
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div
                    style={{
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        padding: '24px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                >
                    <h4 style={{ marginTop: 0, marginBottom: '20px' }}>Promotion Details</h4>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Promotion Name *
                            </label>
                            <input
                                type="text"
                                name="promotionName"
                                value={formData.promotionName}
                                onChange={handleInputChange}
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    outline: 'none',
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Discount Type *
                            </label>
                            <select
                                name="discountType"
                                value={formData.discountType}
                                onChange={handleInputChange}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    outline: 'none',
                                }}
                            >
                                <option value="percent">Percentage (%)</option>
                                <option value="fixed">Fixed Amount ($)</option>
                                <option value="buy_x_get_y">Buy X Get Y Free</option>
                            </select>
                        </div>
                    </div>

                    {formData.discountType !== 'buy_x_get_y' ? (
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Discount Value *
                            </label>
                            <input
                                type="number"
                                name="discountValue"
                                value={formData.discountValue}
                                onChange={handleInputChange}
                                required
                                min="0"
                                step="0.01"
                                placeholder={formData.discountType === 'percent' ? 'Enter percentage (e.g., 20)' : 'Enter amount (e.g., 10.00)'}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    outline: 'none',
                                }}
                            />
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                    Buy Quantity *
                                </label>
                                <input
                                    type="number"
                                    name="buyQty"
                                    value={formData.buyQty}
                                    onChange={handleInputChange}
                                    required
                                    min="1"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #dee2e6',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        outline: 'none',
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                    Free Quantity *
                                </label>
                                <input
                                    type="number"
                                    name="freeQty"
                                    value={formData.freeQty}
                                    onChange={handleInputChange}
                                    required
                                    min="1"
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        border: '1px solid #dee2e6',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        outline: 'none',
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Start Date *
                            </label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleInputChange}
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    outline: 'none',
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                End Date *
                            </label>
                            <input
                                type="date"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleInputChange}
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    outline: 'none',
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                            Apply To *
                        </label>
                        <select
                            name="applyTo"
                            value={formData.applyTo}
                            onChange={(e) => {
                                handleInputChange(e);
                                setSelectedTargets([]);
                            }}
                            style={{
                                width: '100%',
                                padding: '10px',
                                border: '1px solid #dee2e6',
                                borderRadius: '8px',
                                fontSize: '14px',
                                outline: 'none',
                            }}
                        >
                            <option value="all">All Products</option>
                            <option value="item">Specific Products</option>
                            <option value="category">Product Categories</option>
                            <option value="brand">Product Brands</option>
                        </select>
                    </div>

                    {formData.applyTo !== 'all' && (
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                Select {formData.applyTo === 'item' ? 'Products' : formData.applyTo === 'category' ? 'Categories' : 'Brands'} *
                            </label>
                            <div
                                style={{
                                    border: '1px solid #dee2e6',
                                    borderRadius: '8px',
                                    padding: '12px',
                                    maxHeight: '300px',
                                    overflowY: 'auto',
                                    backgroundColor: '#f8f9fa',
                                }}
                            >
                                {getTargetList().map((item) => {
                                    const itemId = getTargetId(item);
                                    return (
                                        <div
                                            key={itemId}
                                            style={{
                                                padding: '8px',
                                                marginBottom: '8px',
                                                backgroundColor: 'white',
                                                borderRadius: '6px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedTargets.includes(itemId)}
                                                onChange={() => handleTargetSelection(itemId)}
                                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                            />
                                            <label style={{ margin: 0, cursor: 'pointer', flex: 1, ...khmerFontStyle }}>
                                                {getTargetName(item)}
                                            </label>
                                        </div>
                                    );
                                })}
                            </div>
                            <div style={{ marginTop: '8px', fontSize: '14px', color: '#6c757d' }}>
                                Selected: {selectedTargets.length} {formData.applyTo}(s)
                            </div>
                        </div>
                    )}

                    <div
                        style={{
                            marginBottom: '20px',
                            padding: '10px',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        <input
                            type="checkbox"
                            id="isActive"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleInputChange}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        <label htmlFor="isActive" style={{ margin: 0, cursor: 'pointer', userSelect: 'none' }}>
                            Promotion is Active
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '16px',
                            backgroundColor: loading ? '#6c757d' : '#198754',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: '600',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                        }}
                    >
                        {loading ? (
                            <>
                                <div
                                    style={{
                                        width: '20px',
                                        height: '20px',
                                        border: '3px solid rgba(255,255,255,0.3)',
                                        borderTop: '3px solid white',
                                        borderRadius: '50%',
                                        animation: 'spin 1s linear infinite',
                                    }}
                                />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Tag size={20} />
                                {mode === 'add' ? 'Create Promotion' : 'Update Promotion'}
                            </>
                        )}
                    </button>
                </div>
            </form>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

const PromotionView = ({ promotionId, onBack, onEdit }) => {
    const [promotion, setPromotion] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (promotionId) fetchPromotionData();
    }, [promotionId]);

    const fetchPromotionData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/Promotion/${promotionId}`);
            const data = await response.json();
            setPromotion(data);
        } catch (error) {
            console.error('❌ Error:', error);
        }
        setLoading(false);
    };

    const getDiscountDisplay = () => {
        if (!promotion) return 'N/A';
        if (promotion.discountType === 'percent') {
            return `${promotion.discountValue}% Off`;
        } else if (promotion.discountType === 'fixed') {
            return `$${promotion.discountValue} Off`;
        } else if (promotion.discountType === 'buy_x_get_y') {
            return `Buy ${promotion.buyQty} Get ${promotion.freeQty} Free`;
        }
        return 'N/A';
    };

    const getStatusBadge = () => {
        if (!promotion) return { text: 'Unknown', color: '#6c757d' };

        const now = new Date();
        const startDate = new Date(promotion.startDate);
        const endDate = new Date(promotion.endDate);

        if (!promotion.isActive) {
            return { text: 'Inactive', color: '#6c757d' };
        }
        if (now < startDate) {
            return { text: 'Scheduled', color: '#0dcaf0' };
        }
        if (now > endDate) {
            return { text: 'Expired', color: '#dc3545' };
        }
        return { text: 'Active', color: '#198754' };
    };

    if (loading || !promotion) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div
                    style={{
                        width: '48px',
                        height: '48px',
                        border: '4px solid #f3f3f3',
                        borderTop: '4px solid #0d6efd',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto',
                    }}
                />
            </div>
        );
    }

    const status = getStatusBadge();

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '24px',
                    marginBottom: '24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <button
                            onClick={onBack}
                            style={{
                                padding: '8px',
                                backgroundColor: '#f8f9fa',
                                border: '1px solid #dee2e6',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <h3 style={{ margin: 0 }}>Promotion Details</h3>
                    </div>
                    <button
                        onClick={() => onEdit(promotionId)}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: '#198754',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        <Edit2 size={16} />
                        Edit
                    </button>
                </div>
            </div>

            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '32px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                }}
            >
                <div style={{ textAlign: 'center', marginBottom: '32px', paddingBottom: '24px', borderBottom: '2px solid #dee2e6' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                        <Tag size={48} color="#0d6efd" />
                    </div>
                    <h2 style={{ margin: '0 0 12px 0', ...khmerFontStyle }}>{promotion.promotionName}</h2>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#198754', marginBottom: '12px' }}>
                        {getDiscountDisplay()}
                    </div>
                    <span
                        style={{
                            padding: '8px 16px',
                            backgroundColor: `${status.color}20`,
                            color: status.color,
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: '600',
                        }}
                    >
                        {status.text}
                    </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                    <div>
                        <h4 style={{ marginTop: 0, marginBottom: '16px', color: '#495057' }}>
                            <Calendar size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                            Promotion Period
                        </h4>
                        <div style={{ display: 'grid', gap: '12px' }}>
                            <div>
                                <strong>Start Date:</strong>{' '}
                                {new Date(promotion.startDate).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </div>
                            <div>
                                <strong>End Date:</strong>{' '}
                                {new Date(promotion.endDate).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 style={{ marginTop: 0, marginBottom: '16px', color: '#495057' }}>
                            <Percent size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                            Discount Details
                        </h4>
                        <div style={{ display: 'grid', gap: '12px' }}>
                            <div>
                                <strong>Type:</strong>{' '}
                                <span
                                    style={{
                                        padding: '4px 12px',
                                        backgroundColor: '#e7f3ff',
                                        color: '#0d6efd',
                                        borderRadius: '12px',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                    }}
                                >
                                    {promotion.discountType}
                                </span>
                            </div>
                            {promotion.discountType !== 'buy_x_get_y' ? (
                                <div>
                                    <strong>Value:</strong> {promotion.discountType === 'percent' ? `${promotion.discountValue}%` : `$${promotion.discountValue}`}
                                </div>
                            ) : (
                                <div>
                                    <strong>Offer:</strong> Buy {promotion.buyQty} Get {promotion.freeQty} Free
                                </div>
                            )}
                            <div>
                                <strong>Apply To:</strong>{' '}
                                <span
                                    style={{
                                        padding: '4px 12px',
                                        backgroundColor: '#fff3cd',
                                        color: '#664d03',
                                        borderRadius: '12px',
                                        fontSize: '13px',
                                        fontWeight: '500',
                                    }}
                                >
                                    {promotion.applyTo}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {promotion.promotionTargets && promotion.promotionTargets.length > 0 && (
                    <div
                        style={{
                            marginTop: '24px',
                            padding: '20px',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px',
                        }}
                    >
                        <h4 style={{ marginTop: 0, marginBottom: '16px', color: '#495057' }}>
                            <Gift size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
                            Targeted {promotion.applyTo === 'item' ? 'Products' : promotion.applyTo === 'category' ? 'Categories' : 'Brands'}
                        </h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {promotion.promotionTargets.map((target, index) => (
                                <span
                                    key={index}
                                    style={{
                                        padding: '6px 12px',
                                        backgroundColor: 'white',
                                        border: '1px solid #dee2e6',
                                        borderRadius: '6px',
                                        fontSize: '14px',
                                    }}
                                >
                                    {promotion.applyTo === 'item' && `Product ID: ${target.itemID}`}
                                    {promotion.applyTo === 'category' && `Category ID: ${target.categoryID}`}
                                    {promotion.applyTo === 'brand' && `Brand ID: ${target.brandID}`}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default PromotionApp;
