import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, X, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import ApiConstants from '../api/constand.jsx';

const authService = {
    getAuthHeader: () => {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    }
};

const Customers = () => {
    const { darkMode } = useOutletContext();
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false); // ADD THIS LINE
    const [editMode, setEditMode] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const itemsPerPage = 10;

    const [formData, setFormData] = useState({
        customerID: 0,
        customerName: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const response = await fetch(ApiConstants.getFullUrl(ApiConstants.customerurl), {
                headers: {
                    ...authService.getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('API Error:', errorData);
                throw new Error(`Failed to fetch customers: ${errorData.message || response.statusText}`);
            }

            const data = await response.json();
            setCustomers(data);
        } catch (error) {
            console.error('Error fetching customers:', error);
            alert(`Failed to load customers. Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const url = editMode
                ? `${ApiConstants.getFullUrl(ApiConstants.customerurl)}/${formData.customerID}`
                : ApiConstants.getFullUrl(ApiConstants.customerurl);
            const method = editMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...authService.getAuthHeader()
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                await fetchCustomers();
                resetForm();
                setShowModal(false);
                alert(editMode ? 'Customer updated successfully!' : 'Customer added successfully!');
            } else {
                const error = await response.json();
                alert(error.message || 'Operation failed');
            }
        } catch (error) {
            alert('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    // ADD THIS FUNCTION
    const handleView = (customer, e) => {
        e.stopPropagation();
        setSelectedCustomer(customer);
        setShowViewModal(true);
    };

    // ADD THIS FUNCTION
    const handleRowClick = (customer) => {
        setSelectedCustomer(customer);
    };

    const handleEdit = (customer, e) => {
        e.stopPropagation();
        setFormData({
            customerID: customer.customerID,
            customerName: customer.customerName,
            phone: customer.phone,
            address: customer.address
        });
        setEditMode(true);
        setShowModal(true);
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this customer?')) return;
        try {
            const response = await fetch(
                `${ApiConstants.getFullUrl(ApiConstants.customerurl)}/${id}`,
                {
                    method: 'DELETE',
                    headers: authService.getAuthHeader()
                }
            );
            if (response.ok) {
                fetchCustomers();
                alert('Customer deleted successfully!');
            } else {
                const error = await response.json();
                alert(error.message || 'Failed to delete customer');
            }
        } catch (error) {
            alert('Failed to delete customer');
        }
    };

    const resetForm = () => {
        setFormData({
            customerID: 0,
            customerName: '',
            phone: '',
            address: ''
        });
        setEditMode(false);
    };

    const filteredCustomers = customers.filter(customer =>
        customer.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const offset = currentPage * itemsPerPage;
    const currentItems = filteredCustomers.slice(offset, offset + itemsPerPage);
    const pageCount = Math.ceil(filteredCustomers.length / itemsPerPage);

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
            borderColor: '#3b82f6'
        }
    };

    if (loading) {
        return (
            <div style={{ ...styles.container, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <style>
                    {`
                        @keyframes spin {
                            0% { transform: rotate(0deg); }
                            100% { transform: rotate(360deg); }
                        }
                    `}
                </style>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        width: '50px',
                        height: '50px',
                        border: `5px solid ${darkMode ? '#334155' : '#e5e7eb'}`,
                        borderTop: '5px solid #3b82f6',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                    }} />
                    <div style={{ fontSize: '18px', color: darkMode ? '#94a3b8' : '#6b7280' }}>
                        Loading customers...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <style>
                {`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}
            </style>

            <div style={styles.header}>
                <h1 style={styles.title}>Customer Management</h1>
                <div style={styles.searchBox}>
                    <Search size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
                    <input
                        type="text"
                        placeholder="Search customers..."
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
                    Add Customer
                </button>
            </div>

            <div style={styles.table}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th style={styles.th}>Customer Name</th>
                            <th style={styles.th}>Phone</th>
                            <th style={styles.th}>Address</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentItems.length === 0 ? (
                            <tr>
                                <td colSpan="4" style={{ ...styles.td, textAlign: 'center', padding: '40px' }}>
                                    <div style={{ color: darkMode ? '#64748b' : '#9ca3af' }}>
                                        {searchTerm ? 'No customers found matching your search.' : 'No customers available. Click "Add Customer" to create one.'}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            currentItems.map((customer) => (
                                <tr
                                    key={customer.customerID}
                                    onClick={() => handleRowClick(customer)}
                                    style={{
                                        cursor: 'pointer',
                                        backgroundColor: selectedCustomer?.customerID === customer.customerID
                                            ? (darkMode ? '#1e3a5f' : '#e0f2fe')
                                            : 'transparent',
                                        transition: 'background-color 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (selectedCustomer?.customerID !== customer.customerID) {
                                            e.currentTarget.style.backgroundColor = darkMode ? '#1e293b' : '#f9fafb';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (selectedCustomer?.customerID !== customer.customerID) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                        }
                                    }}
                                >
                                    <td style={styles.td}>{customer.customerName}</td>
                                    <td style={styles.td}>{customer.phone}</td>
                                    <td style={styles.td}>{customer.address}</td>
                                    <td style={styles.td}>
                                        <button
                                            style={{ ...styles.actionButton, backgroundColor: '#dcfce7', color: '#16a34a' }}
                                            onClick={(e) => handleView(customer, e)}
                                            title="View customer"
                                        >
                                            <Eye size={16} />
                                        </button>
                                        <button
                                            style={{ ...styles.actionButton, backgroundColor: '#dbeafe', color: '#2563eb' }}
                                            onClick={(e) => handleEdit(customer, e)}
                                            title="Edit customer"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            style={{ ...styles.actionButton, backgroundColor: '#fee2e2', color: '#dc2626' }}
                                            onClick={(e) => handleDelete(customer.customerID, e)}
                                            title="Delete customer"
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

            {filteredCustomers.length > 0 && (
                <div style={styles.paginationContainer}>
                    <div style={styles.paginationInfo}>
                        Showing {offset + 1} to {Math.min(offset + itemsPerPage, filteredCustomers.length)} of {filteredCustomers.length} customers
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
                                {editMode ? 'Edit Customer' : 'Add New Customer'}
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
                                <label style={styles.label}>Customer Name *</label>
                                <input
                                    type="text"
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleInputChange}
                                    required
                                    style={styles.input}
                                    placeholder="Enter customer name"
                                    disabled={submitting}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Phone</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    style={styles.input}
                                    placeholder="Enter phone number"
                                    disabled={submitting}
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>Address</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    style={styles.input}
                                    placeholder="Enter address"
                                    disabled={submitting}
                                />
                            </div>

                            <div style={styles.buttonGroup}>
                                <button
                                    type="submit"
                                    style={styles.submitButton}
                                    disabled={submitting}
                                >
                                    {submitting ? 'Saving...' : (editMode ? 'Update Customer' : 'Create Customer')}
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

            {showViewModal && selectedCustomer && (
                <div style={styles.modal} onClick={() => setShowViewModal(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, color: darkMode ? '#f1f5f9' : '#1f2937' }}>
                                View Customer Details
                            </h2>
                            <button
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: darkMode ? '#94a3b8' : '#6b7280' }}
                                onClick={() => setShowViewModal(false)}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}>Customer Name:</strong>
                            <div style={{ color: darkMode ? '#f1f5f9' : '#374151', marginTop: '4px' }}>{selectedCustomer.customerName}</div>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}>Phone:</strong>
                            <div style={{ color: darkMode ? '#f1f5f9' : '#374151', marginTop: '4px' }}>{selectedCustomer.phone}</div>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                            <strong style={{ color: darkMode ? '#f1f5f9' : '#1f2937' }}>Address:</strong>
                            <div style={{ color: darkMode ? '#f1f5f9' : '#374151', marginTop: '4px' }}>{selectedCustomer.address}</div>
                        </div>

                        <div style={{ textAlign: 'right', marginTop: '24px' }}>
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
                                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                                onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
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

export default Customers;