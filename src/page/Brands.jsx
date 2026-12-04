import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, Image as ImageIcon, X, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import ApiConstants from '../api/constand.jsx';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const authService = {
    getAuthHeader: () => {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    }
};

const Brands = () => {
    const { darkMode } = useOutletContext();
    const { t } = useLanguage();
    const { showToast } = useToast();
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [viewBrand, setViewBrand] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [selectedBrand, setSelectedBrand] = useState(null);

    const itemsPerPage = 10;

    const [formData, setFormData] = useState({
        BrandID: 0,
        BrandName: '',
        Description: '',
        IsActive: true,
        ImageFile: null
    });

    useEffect(() => {
        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        try {
            const response = await fetch(ApiConstants.getFullUrl(ApiConstants.brandurl), {
                headers: {
                    ...authService.getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('API Error:', errorData);
                throw new Error(`Failed to fetch brands: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();
            const transformedData = data.map(brand => ({
                BrandID: brand.brandID,
                BrandName: brand.brandName,
                Description: brand.description,
                Image: brand.image,
                IsActive: brand.isActive
            }));

            setBrands(transformedData);
        } catch (error) {
            console.error('Error fetching brands:', error);
            showToast(`Failed to load brands: ${error.message}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showToast(t.imageTooLarge, 'warning');
                return;
            }
            if (!file.type.startsWith('image/')) {
                showToast(t.invalidImage, 'warning');
                return;
            }
            setFormData({ ...formData, ImageFile: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        const formDataToSend = new FormData();
        if (editMode) {
            formDataToSend.append('BrandID', formData.BrandID);
        }
        formDataToSend.append('BrandName', formData.BrandName);
        formDataToSend.append('Description', formData.Description || '');
        formDataToSend.append('IsActive', formData.IsActive ? 'true' : 'false');
        if (formData.ImageFile) {
            formDataToSend.append('ImageFile', formData.ImageFile);
        }

        try {
            const url = editMode
                ? `${ApiConstants.getFullUrl(ApiConstants.brandurl)}/${formData.BrandID}`
                : ApiConstants.getFullUrl(ApiConstants.brandurl);
            const method = editMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: authService.getAuthHeader(),
                body: formDataToSend
            });

            if (response.ok) {
                await fetchBrands();
                resetForm();
                setShowModal(false);
                showToast(editMode ? t.brandUpdated : t.brandAdded);
            } else {
                let errorMessage = 'Operation failed';
                try {
                    const error = await response.json();
                    if (error.message) {
                        errorMessage = error.message;
                    } else if (error.errors) {
                        errorMessage = Object.values(error.errors).flat().join('\n');
                    } else if (error.title) {
                        errorMessage = error.title;
                    }
                } catch {
                    errorMessage = await response.text();
                }
                showToast(errorMessage || t.operationFailed, 'error');
            }
        } catch (error) {
            console.error('Submit error:', error);
            showToast(`Error: ${error.message || 'Network error connecting to API'}`, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (brand, e) => {
        e.stopPropagation();
        setFormData({
            BrandID: brand.BrandID,
            BrandName: brand.BrandName,
            Description: brand.Description || '',
            IsActive: brand.IsActive,
            ImageFile: null
        });
        if (brand.Image && brand.Image !== '/defaul.jpg') {
            setImagePreview(ApiConstants.getImageUrl(brand.Image));
        } else {
            setImagePreview(null);
        }
        setEditMode(true);
        setShowModal(true);
    };

    const handleView = (brand, e) => {
        e.stopPropagation();
        setViewBrand(brand);
        setShowViewModal(true);
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this brand?')) return;
        try {
            const response = await fetch(
                `${ApiConstants.getFullUrl(ApiConstants.brandurl)}/${id}`,
                {
                    method: 'DELETE',
                    headers: authService.getAuthHeader()
                }
            );
            if (response.ok) {
                fetchBrands();
                alert('Brand deleted successfully!');
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to delete brand');
            }
        } catch (error) {
            alert('Failed to delete brand');
        }
    };

    const resetForm = () => {
        setFormData({
            BrandID: 0,
            BrandName: '',
            Description: '',
            IsActive: true,
            ImageFile: null
        });
        setImagePreview(null);
        setEditMode(false);
    };

    const filteredBrands = brands.filter(brand =>
        brand.BrandName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleRowClick = (brand) => {
        setSelectedBrand(selectedBrand?.BrandID === brand.BrandID ? null : brand);
    };

    const offset = currentPage * itemsPerPage;
    const currentItems = filteredBrands.slice(offset, offset + itemsPerPage);
    const pageCount = Math.ceil(filteredBrands.length / itemsPerPage);

    const styles = {
        container: {
            padding: '24px',
            backgroundColor: darkMode ? '#0f172a' : '#f8f9fa',
            minHeight: '100vh'
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '16px'
        },
        title: {
            fontSize: '24px',
            fontWeight: 'bold',
            color: darkMode ? '#f1f5f9' : '#1f2937',
            margin: 0
        },
        searchBox: {
            position: 'relative',
            flex: 1,
            maxWidth: '400px'
        },
        searchInput: {
            width: '100%',
            padding: '10px 12px 10px 40px',
            border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
            borderRadius: '8px',
            fontSize: '14px',
            backgroundColor: darkMode ? '#1e293b' : 'white',
            color: darkMode ? '#f1f5f9' : '#1f2937',
            outline: 'none'
        },
        addButton: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'transform 0.2s'
        },
        table: {
            width: '100%',
            backgroundColor: darkMode ? '#1e293b' : 'white',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: darkMode ? '0 4px 6px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)'
        },
        th: {
            padding: '16px',
            textAlign: 'left',
            fontWeight: '600',
            fontSize: '14px',
            color: darkMode ? '#94a3b8' : '#6b7280',
            backgroundColor: darkMode ? '#334155' : '#f9fafb',
            borderBottom: `1px solid ${darkMode ? '#475569' : '#e5e7eb'}`
        },
        td: {
            padding: '16px',
            fontSize: '14px',
            color: darkMode ? '#cbd5e1' : '#374151',
            borderBottom: `1px solid ${darkMode ? '#334155' : '#f3f4f6'}`
        },
        badge: {
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '500'
        },
        imageThumb: {
            width: '50px',
            height: '50px',
            objectFit: 'cover',
            borderRadius: '8px',
            border: `2px solid ${darkMode ? '#334155' : '#e5e7eb'}`
        },
        imagePlaceholder: {
            width: '50px',
            height: '50px',
            backgroundColor: darkMode ? '#334155' : '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '8px'
        },
        actionButton: {
            padding: '6px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            marginRight: '8px',
            transition: 'all 0.2s'
        },
        modal: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
        },
        modalContent: {
            backgroundColor: darkMode ? '#1e293b' : 'white',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '600px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        },
        formGroup: {
            marginBottom: '20px'
        },
        label: {
            display: 'block',
            marginBottom: '8px',
            fontSize: '14px',
            fontWeight: '600',
            color: darkMode ? '#f1f5f9' : '#1f2937'
        },
        input: {
            width: '100%',
            padding: '12px',
            border: `2px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
            borderRadius: '8px',
            fontSize: '14px',
            backgroundColor: darkMode ? '#334155' : 'white',
            color: darkMode ? '#f1f5f9' : '#1f2937',
            outline: 'none',
            boxSizing: 'border-box'
        },
        textarea: {
            width: '100%',
            padding: '12px',
            border: `2px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
            borderRadius: '8px',
            fontSize: '14px',
            backgroundColor: darkMode ? '#334155' : 'white',
            color: darkMode ? '#f1f5f9' : '#1f2937',
            outline: 'none',
            minHeight: '100px',
            resize: 'vertical',
            boxSizing: 'border-box'
        },
        imageUpload: {
            border: `2px dashed ${darkMode ? '#475569' : '#cbd5e1'}`,
            borderRadius: '8px',
            padding: '20px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            backgroundColor: darkMode ? '#334155' : '#f9fafb'
        },
        imagePreview: {
            marginTop: '12px',
            position: 'relative',
            display: 'inline-block'
        },
        previewImage: {
            maxWidth: '200px',
            maxHeight: '200px',
            borderRadius: '8px',
            border: `2px solid ${darkMode ? '#475569' : '#e5e7eb'}`
        },
        buttonGroup: {
            display: 'flex',
            gap: '12px',
            marginTop: '24px'
        },
        submitButton: {
            flex: 1,
            padding: '12px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
        },
        cancelButton: {
            flex: 1,
            padding: '12px',
            backgroundColor: darkMode ? '#475569' : '#e5e7eb',
            color: darkMode ? '#f1f5f9' : '#374151',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer'
        },
        paginationContainer: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '20px',
            padding: '16px 20px',
            backgroundColor: darkMode ? '#1e293b' : 'white',
            borderRadius: '12px',
            boxShadow: darkMode ? '0 4px 6px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)'
        },
        paginationInfo: {
            fontSize: '14px',
            color: darkMode ? '#94a3b8' : '#6b7280',
            fontWeight: '500'
        },
        paginationControls: {
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        pageButton: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            padding: '8px 12px',
            border: `1px solid ${darkMode ? '#475569' : '#e2e8f0'}`,
            borderRadius: '8px',
            backgroundColor: darkMode ? '#334155' : 'white',
            color: darkMode ? '#f1f5f9' : '#374151',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s'
        },
        pageButtonDisabled: {
            opacity: 0.5,
            cursor: 'not-allowed'
        },
        pageNumberButton: {
            padding: '8px 14px',
            border: `1px solid ${darkMode ? '#475569' : '#e2e8f0'}`,
            borderRadius: '8px',
            backgroundColor: darkMode ? '#334155' : 'white',
            color: darkMode ? '#f1f5f9' : '#374151',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s',
            minWidth: '40px'
        },
        pageNumberButtonActive: {
            backgroundColor: '#3b82f6',
            color: 'white',
            border: '1px solid #3b82f6'
        }
    };

    const khmerFontStyle = {
        fontFamily: '"Khmer OS Battambang", sans-serif',
    };

    if (loading) {
        return (
            <div style={{ ...styles.container, padding: '24px' }}>
                <div style={{ ...styles.header }}>
                    <div style={{ height: '32px', width: '200px', backgroundColor: darkMode ? '#334155' : '#e2e8f0', borderRadius: '4px', animation: 'pulse 1.5s infinite' }}></div>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ height: '40px', width: '250px', backgroundColor: darkMode ? '#334155' : '#e2e8f0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }}></div>
                        <div style={{ height: '40px', width: '120px', backgroundColor: darkMode ? '#334155' : '#e2e8f0', borderRadius: '8px', animation: 'pulse 1.5s infinite' }}></div>
                    </div>
                </div>
                <div style={styles.table}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <th key={i} style={styles.th}>
                                        <div style={{ height: '20px', width: '80%', backgroundColor: darkMode ? '#475569' : '#cbd5e1', borderRadius: '4px', animation: 'pulse 1.5s infinite' }}></div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {[1, 2, 3, 4, 5].map((row) => (
                                <tr key={row}>
                                    {[1, 2, 3, 4, 5].map((col) => (
                                        <td key={col} style={styles.td}>
                                            <div style={{ 
                                                height: col === 1 ? '50px' : '20px', 
                                                width: col === 1 ? '50px' : '100%', 
                                                backgroundColor: darkMode ? '#334155' : '#e2e8f0', 
                                                borderRadius: col === 1 ? '8px' : '4px', 
                                                animation: 'pulse 1.5s infinite' 
                                            }}></div>
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <style>
                    {`
                        @keyframes pulse {
                            0%, 100% { opacity: 1; }
                            50% { opacity: .5; }
                        }
                    `}
                </style>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1 style={styles.title}>{t.brandManagement}</h1>
                <div style={styles.searchBox}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder={t.searchBrands}
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(0);
                        }}
                        style={styles.searchInput}
                    />
                </div>
                <button
                    style={styles.addButton}
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                    onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                >
                    <Plus size={20} />
                    {t.addBrand}
                </button>
            </div>

            <div style={styles.table}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th style={styles.th}>{t.image}</th>
                            <th style={styles.th}>{t.brandName}</th>
                            <th style={styles.th}>{t.description}</th>
                            <th style={styles.th}>{t.status}</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentItems.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ ...styles.td, textAlign: 'center', padding: '40px' }}>
                                    <div style={{ color: darkMode ? '#64748b' : '#9ca3af' }}>
                                        {searchTerm ? 'No brands found matching your search.' : 'No brands available. Click "Add Brand" to create one.'}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            currentItems.map((brand) => (
                                <tr
                                    key={brand.BrandID}
                                    onClick={() => handleRowClick(brand)}
                                    style={{
                                        cursor: 'pointer',
                                        backgroundColor: selectedBrand?.BrandID === brand.BrandID
                                            ? (darkMode ? '#1e3a5f' : '#e0f2fe')
                                            : 'transparent',
                                        transition: 'background-color 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (selectedBrand?.BrandID !== brand.BrandID) {
                                            e.currentTarget.style.backgroundColor = darkMode ? '#1e293b' : '#f9fafb';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (selectedBrand?.BrandID !== brand.BrandID) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                        }
                                    }}
                                >
                                    <td style={styles.td}>
                                        {brand.Image && brand.Image !== '/defaul.jpg' ? (
                                            <img
                                                src={ApiConstants.getImageUrl(brand.Image)}
                                                alt={brand.BrandName}
                                                style={styles.imageThumb}
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div style={{
                                            ...styles.imagePlaceholder,
                                            display: (!brand.Image || brand.Image === '/defaul.jpg') ? 'flex' : 'none'
                                        }}>
                                            <ImageIcon size={24} color="#9ca3b8" />
                                        </div>
                                    </td>
                                    <td style={{ ...styles.td, ...khmerFontStyle }}>{brand.BrandName}</td>
                                    <td style={{ ...styles.td, ...khmerFontStyle }}>{brand.Description || 'N/A'}</td>
                                    <td style={styles.td}>
                                        <span style={{
                                            ...styles.badge,
                                            backgroundColor: brand.IsActive ? '#dcfce7' : '#fee2e2',
                                            color: brand.IsActive ? '#16a34a' : '#dc2626'
                                        }}>
                                            {brand.IsActive ? t.active : t.inactive}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <button
                                            style={{ ...styles.actionButton, backgroundColor: '#dcfce7', color: '#16a34a' }}
                                            onClick={(e) => handleView(brand, e)}
                                            title="View brand"
                                        >
                                            <Eye size={16} />
                                        </button>
                                        <button
                                            style={{ ...styles.actionButton, backgroundColor: '#dbeafe', color: '#2563eb' }}
                                            onClick={(e) => handleEdit(brand, e)}
                                            title="Edit brand"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            style={{ ...styles.actionButton, backgroundColor: '#fee2e2', color: '#dc2626' }}
                                            onClick={(e) => handleDelete(brand.BrandID, e)}
                                            title="Delete brand"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {filteredBrands.length > 0 && (
                <div style={styles.paginationContainer}>
                    <div style={styles.paginationInfo}>
                        Showing {offset + 1} to {Math.min(offset + itemsPerPage, filteredBrands.length)} of {filteredBrands.length} brands
                    </div>
                    <div style={styles.paginationControls}>
                        <button
                            style={{
                                ...styles.pageButton,
                                ...(currentPage === 0 ? styles.pageButtonDisabled : {})
                            }}
                            onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                            disabled={currentPage === 0}
                            onMouseEnter={(e) => {
                                if (currentPage !== 0) {
                                    e.target.style.backgroundColor = darkMode ? '#475569' : '#f3f4f6';
                                }
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = darkMode ? '#334155' : 'white';
                            }}
                        >
                            <ChevronLeft size={18} />
                            Previous
                        </button>

                        {[...Array(pageCount)].map((_, index) => {
                            if (
                                index === 0 ||
                                index === pageCount - 1 ||
                                (index >= currentPage - 1 && index <= currentPage + 1)
                            ) {
                                return (
                                    <button
                                        key={index}
                                        style={{
                                            ...styles.pageNumberButton,
                                            ...(currentPage === index ? styles.pageNumberButtonActive : {})
                                        }}
                                        onClick={() => setCurrentPage(index)}
                                        onMouseEnter={(e) => {
                                            if (currentPage !== index) {
                                                e.target.style.backgroundColor = darkMode ? '#475569' : '#f3f4f6';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (currentPage !== index) {
                                                e.target.style.backgroundColor = darkMode ? '#334155' : 'white';
                                            }
                                        }}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            } else if (index === currentPage - 2 || index === currentPage + 2) {
                                return <span key={index} style={{ padding: '0 4px', color: darkMode ? '#64748b' : '#9ca3af' }}>...</span>;
                            }
                            return null;
                        })}

                        <button
                            style={{
                                ...styles.pageButton,
                                ...(currentPage === pageCount - 1 ? styles.pageButtonDisabled : {})
                            }}
                            onClick={() => setCurrentPage(prev => Math.min(pageCount - 1, prev + 1))}
                            disabled={currentPage === pageCount - 1}
                            onMouseEnter={(e) => {
                                if (currentPage !== pageCount - 1) {
                                    e.target.style.backgroundColor = darkMode ? '#475569' : '#f3f4f6';
                                }
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = darkMode ? '#334155' : 'white';
                            }}
                        >
                            Next
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            )}

            {showModal && (
                <div style={styles.modal} onClick={() => !submitting && setShowModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, color: darkMode ? '#f1f5f9' : '#1f2937' }}>
                                {editMode ? t.editBrand : t.addBrand}
                            </h2>
                            <button
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: darkMode ? '#94a3b8' : '#6b7280' }}
                                onClick={() => setShowModal(false)}
                                disabled={submitting}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>{t.brandName} *</label>
                                <input
                                    type="text"
                                    name="BrandName"
                                    value={formData.BrandName}
                                    onChange={handleInputChange}
                                    required
                                    style={styles.input}
                                    placeholder="Enter brand name"
                                    disabled={submitting}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>{t.description}</label>
                                <textarea
                                    name="Description"
                                    value={formData.Description}
                                    onChange={handleInputChange}
                                    style={styles.textarea}
                                    placeholder="Enter brand description"
                                    disabled={submitting}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>
                                    <input
                                        type="checkbox"
                                        name="IsActive"
                                        checked={formData.IsActive}
                                        onChange={handleInputChange}
                                        style={{ marginRight: '8px' }}
                                        disabled={submitting}
                                    />
                                    {t.active}
                                </label>
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Brand Image</label>
                                <div
                                    style={{ ...styles.imageUpload, opacity: submitting ? 0.6 : 1, cursor: submitting ? 'not-allowed' : 'pointer' }}
                                    onClick={() => !submitting && document.getElementById('imageInput').click()}
                                >
                                    <ImageIcon size={32} color="#94a3b8" style={{ marginBottom: '8px' }} />
                                    <p style={{ margin: 0, color: darkMode ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>
                                        Click to upload image (Max 5MB)
                                    </p>
                                    <input
                                        id="imageInput"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        style={{ display: 'none' }}
                                        disabled={submitting}
                                    />
                                </div>
                                {imagePreview && (
                                    <div style={styles.imagePreview}>
                                        <img src={imagePreview} alt="Preview" style={styles.previewImage} />
                                        <button
                                            type="button"
                                            onClick={() => setImagePreview(null)}
                                            style={{
                                                position: 'absolute',
                                                top: '-10px',
                                                right: '-10px',
                                                backgroundColor: '#dc2626',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '24px',
                                                height: '24px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div style={styles.buttonGroup}>
                                <button
                                    type="submit"
                                    style={styles.submitButton}
                                    disabled={submitting}
                                >
                                    {submitting ? t.saving : (editMode ? t.updateBrand : t.createBrand)}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    style={styles.cancelButton}
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showViewModal && viewBrand && (
                <div style={styles.modal} onClick={() => setShowViewModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, color: darkMode ? '#f1f5f9' : '#1f2937' }}>
                                View Brand Details
                            </h2>
                            <button
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: darkMode ? '#94a3b8' : '#6b7280' }}
                                onClick={() => setShowViewModal(false)}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}>Brand Name:</strong>
                            <div style={{ color: darkMode ? '#f1f5f9' : '#374151' }}>{viewBrand.BrandName}</div>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}>Description:</strong>
                            <div style={{ color: darkMode ? '#f1f5f9' : '#374151' }}>{viewBrand.Description || 'N/A'}</div>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}>Status:</strong>
                            <div style={{ color: darkMode ? '#f1f5f9' : '#374151' }}>
                                <span style={{
                                    ...styles.badge,
                                    backgroundColor: viewBrand.IsActive ? '#dcfce7' : '#fee2e2',
                                    color: viewBrand.IsActive ? '#16a34a' : '#dc2626'
                                }}>
                                    {viewBrand.IsActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}> Image:</strong>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '8px' }}>
                                {viewBrand.Image && viewBrand.Image !== '/defaul.jpg' ? (
                                    <img
                                        src={ApiConstants.getImageUrl(viewBrand.Image)}
                                        alt={viewBrand.BrandName}
                                        style={{ width: '80px', height: '80px', borderRadius: '8px', border: `2px solid ${darkMode ? '#475569' : '#e5e7eb'}` }}
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'flex';
                                        }}
                                    />
                                ) : null}
                                <div style={{
                                    ...styles.imagePlaceholder,
                                    display: (!viewBrand.Image || viewBrand.Image === '/defaul.jpg') ? 'flex' : 'none',
                                    width: '80px',
                                    height: '80px'
                                }}>
                                    <ImageIcon size={32} color="#9ca3b8" />
                                </div>
                            </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            <button
                                onClick={() => setShowViewModal(false)}
                                style={{
                                    padding: '10px 20px',
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    cursor: 'pointer',
                                    transition: 'background-color 0.2s'
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Brands;
