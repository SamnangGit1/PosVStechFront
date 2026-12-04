import React, { useState, useEffect, useCallback } from 'react';
import { Eye, Pencil, Trash2, Plus, Search, Users, Upload, User, Loader2, X } from 'lucide-react';
import './Staff.css';
import ApiConstants from '../api/constand.jsx';

const StaffManagement = () => {
    const API_BASE = ApiConstants.apiurl;
    const IMAGE_BASE = `${ApiConstants.baseurl}/Images`;

    const [staffList, setStaffList] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState(''); // 'add', 'edit', 'view'
    const [selectedStaff, setSelectedStaff] = useState(null);
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageErrors, setImageErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    const handleImageError = (id) => {
        setImageErrors(prev => ({ ...prev, [id]: true }));
    };

    const [formData, setFormData] = useState({
        staffName: '',
        sex: 'Male',
        email: '',
        phone: '',
        address: '',
        department: '',
        salary: '',
        hiredDate: new Date().toISOString().split('T')[0],
        profileFile: null
    });

    const validateForm = () => {
        const newErrors = {};
        if (!formData.staffName.trim()) newErrors.staffName = 'Staff name is required';
        if (formData.email.trim() && !/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Invalid email format';
        if (!formData.salary || parseFloat(formData.salary) <= 0) newErrors.salary = 'Valid salary is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const fetchStaff = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/Staff`);
            if (res.ok) {
                const data = await res.json();
                setStaffList(data);
            } else {
                console.error('Failed to fetch staff');
            }
        } catch (err) {
            console.error('Error fetching staff:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    const openModal = (mode, staff = null) => {
        setModalMode(mode);
        setSelectedStaff(staff);
        setImagePreview(null);
        setErrors({});

        if (mode === 'add') {
            setFormData({
                staffName: '',
                sex: 'Male',
                email: '',
                phone: '',
                address: '',
                department: '',
                salary: '',
                hiredDate: new Date().toISOString().split('T')[0],
                profileFile: null
            });
        } else if (mode === 'edit' && staff) {
            setFormData({
                staffName: staff.staffName || '',
                sex: staff.sex || 'Male',
                email: staff.email || '',
                phone: staff.phone || '',
                address: staff.address || '',
                department: staff.department || '',
                salary: staff.salary || '',
                hiredDate: staff.hiredDate?.split('T')[0] || new Date().toISOString().split('T')[0],
                profileFile: null
            });
            if (staff.profile) {
                setImagePreview(`${IMAGE_BASE}${staff.profile}`);
            }
        } else if (mode === 'view' && staff) {
            if (staff.profile) {
                setImagePreview(`${IMAGE_BASE}${staff.profile}`);
            }
        }

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedStaff(null);
        setImagePreview(null);
        setErrors({});
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                alert('File size must be less than 5MB');
                return;
            }

            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }

            setFormData(prev => ({ ...prev, profileFile: file }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('StaffName', formData.staffName);
            formDataToSend.append('Sex', formData.sex);
            formDataToSend.append('Email', formData.email);
            formDataToSend.append('Phone', formData.phone);
            formDataToSend.append('Address', formData.address);
            formDataToSend.append('Department', formData.department);
            formDataToSend.append('Salary', formData.salary);
            formDataToSend.append('HiredDate', formData.hiredDate);

            if (formData.profileFile) {
                formDataToSend.append('ProfileFile', formData.profileFile);
            }

            let url = `${API_BASE}/Staff`;
            let method = 'POST';
            let successMessage = 'Staff added successfully!';

            if (modalMode === 'edit' && selectedStaff) {
                url = `${API_BASE}/Staff/${selectedStaff.staffID}`;
                method = 'PUT';
                successMessage = 'Staff updated successfully!';
            }

            const res = await fetch(url, {
                method: method,
                body: formDataToSend
            });

            if (res.ok) {
                fetchStaff();
                closeModal();
            } else {
                const errorText = await res.text();
                try {
                    const errorData = JSON.parse(errorText);
                    alert(errorData.message || `Error ${modalMode === 'add' ? 'adding' : 'updating'} staff`);
                } catch {
                    alert(`Error ${modalMode === 'add' ? 'adding' : 'updating'} staff: ${errorText}`);
                }
            }

        } catch (err) {
            console.error('Submit error:', err);
            alert('Error: ' + (err.message || 'Something went wrong'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this staff member? This action cannot be undone.')) return;

        try {
            const res = await fetch(`${API_BASE}/Staff/${id}`, {
                method: 'DELETE'
            });

            if (res.ok) {
                fetchStaff();
            } else {
                alert('Error deleting staff');
            }
        } catch (err) {
            alert('Error: ' + err.message);
        }
    };

    const getProfileImageUrl = (profilePath) => {
        if (!profilePath) return null;

        if (profilePath.startsWith('http')) {
            return profilePath;
        }

        if (profilePath === '/userDefault.png' || profilePath === 'userDefault.png') {
            return `${IMAGE_BASE}/userDefault.png`;
        }

        const normalizedPath = profilePath.startsWith('/') ? profilePath : `/${profilePath}`;
        return `${IMAGE_BASE}${normalizedPath}`;
    };

    const filteredStaff = staffList.filter(s =>
        s.staffName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderProfileImage = (staff, size = '48px') => {
        const imageUrl = getProfileImageUrl(staff.profile);

        if (imageUrl) {
            return (
                <img
                    src={imageUrl}
                    alt={staff.staffName}
                    className="staff-avatar"
                    style={{ width: size, height: size }}
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                    }}
                />
            );
        }
        return null;
    };

    return (
        <div className="staff-page">
            <div style={{ maxWidth: 1400, margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                    <div>
                        <h1 className="staff-header-title">
                            <Users size={28} color="#2563eb" style={{ marginRight: '8px', verticalAlign: 'text-bottom' }} />
                            Staff Management
                        </h1>
                        <p className="staff-header-subtitle">Manage your employees and team members</p>
                    </div>
                    <button className="staff-btn-primary" onClick={() => openModal('add')}>
                        <Plus size={18} />
                        Add Staff
                    </button>
                </div>

                <div className="staff-card">
                    <div style={{ width: '100%', maxWidth: '400px' }}>
                        <div className="staff-input-group">
                            <Search size={18} color="#94a3b8" />
                            <input
                                type="text"
                                className="staff-input"
                                placeholder="Search by name, email, or department..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="staff-card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table className="staff-table">
                        <thead>
                            <tr>
                                <th>Profile</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Department</th>
                                <th>Salary</th>
                                <th>Hired Date</th>
                                <th>Sex</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStaff.length === 0 ? (
                                <tr>
                                    <td colSpan="9" style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
                                        No staff members found
                                    </td>
                                </tr>
                            ) : (
                                filteredStaff.map((staff) => (
                                    <tr key={staff.staffID}>
                                        <td>
                                            {renderProfileImage(staff, '40px')}
                                            {!staff.profile && (
                                                <div className="default-avatar" style={{ width: '40px', height: '40px' }}>
                                                    {staff.staffName?.charAt(0) || <User size={20} />}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ fontWeight: 700, color: '#0f172a' }}>{staff.staffName}</td>
                                        <td>{staff.email}</td>
                                        <td>{staff.phone}</td>
                                        <td>
                                            <span className="badge badge-info">{staff.department}</span>
                                        </td>
                                        <td style={{ fontWeight: 700, color: '#166534' }}>
                                            ${parseFloat(staff.salary || 0).toLocaleString('en-US', {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2
                                            })}
                                        </td>
                                        <td>{new Date(staff.hiredDate).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`badge ${staff.sex === 'Male' ? 'badge-primary' : 'badge-pink'}`}>
                                                {staff.sex}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                                                <button className="staff-action-btn view" onClick={() => openModal('view', staff)} title="View">
                                                    <Eye size={16} />
                                                </button>
                                                <button className="staff-action-btn edit" onClick={() => openModal('edit', staff)} title="Edit">
                                                    <Pencil size={16} />
                                                </button>
                                                <button className="staff-action-btn delete" onClick={() => handleDelete(staff.staffID)} title="Delete">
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
                <div className="staff-modal-overlay">
                    <div className="staff-modal">
                        <div className="staff-modal-header">
                            <h5 className="staff-modal-title">
                                {modalMode === 'add' && 'Add New Staff'}
                                {modalMode === 'edit' && 'Edit Staff'}
                                {modalMode === 'view' && 'Staff Details'}
                            </h5>
                            <button className="staff-modal-close" onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>

                        <div className="staff-modal-body">
                            {modalMode === 'view' && selectedStaff ? (
                                <div>
                                    <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                                        {renderProfileImage(selectedStaff, '100px')}
                                        {!selectedStaff.profile && (
                                            <div className="default-avatar" style={{ width: '100px', height: '100px', fontSize: '2rem', margin: '0 auto' }}>
                                                {selectedStaff.staffName?.charAt(0) || <User size={40} />}
                                            </div>
                                        )}
                                        <h4 style={{ margin: '1rem 0 0.25rem 0', fontWeight: 800 }}>{selectedStaff.staffName}</h4>
                                        <p style={{ color: '#64748b', margin: 0 }}>{selectedStaff.department}</p>
                                    </div>
                                    <div className="grid-2">
                                        <div>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Email</span>
                                            <div style={{ fontSize: '1rem', fontWeight: 600 }}>{selectedStaff.email}</div>
                                        </div>
                                        <div>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Phone</span>
                                            <div style={{ fontSize: '1rem', fontWeight: 600 }}>{selectedStaff.phone}</div>
                                        </div>
                                    </div>
                                    <div className="grid-2">
                                        <div>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Sex</span>
                                            <div style={{ marginTop: '0.25rem' }}>
                                                <span className={`badge ${selectedStaff.sex === 'Male' ? 'badge-primary' : 'badge-pink'}`}>
                                                    {selectedStaff.sex}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Salary</span>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#166534' }}>
                                                ${parseFloat(selectedStaff.salary || 0).toLocaleString('en-US', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid-2">
                                        <div>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Hired Date</span>
                                            <div style={{ fontSize: '1rem', fontWeight: 600 }}>{new Date(selectedStaff.hiredDate).toLocaleDateString()}</div>
                                        </div>
                                        <div>
                                            <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Department</span>
                                            <div style={{ marginTop: '0.25rem' }}>
                                                <span className="badge badge-info">{selectedStaff.department}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ marginTop: '1rem' }}>
                                        <span style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>Address</span>
                                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>{selectedStaff.address}</p>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <label className="staff-form-label">Profile Picture</label>
                                        <div className="profile-upload" onClick={() => document.getElementById('profileInput').click()}>
                                            {imagePreview && !imageErrors['preview'] ? (
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="profile-preview"
                                                    style={{ marginBottom: '0.5rem' }}
                                                    onError={() => handleImageError('preview')}
                                                />
                                            ) : (
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                    <Upload size={32} color="#94a3b8" style={{ marginBottom: '0.5rem' }} />
                                                    <span style={{ color: '#64748b', fontWeight: 600 }}>Click to upload profile picture</span>
                                                    <small style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Maximum file size: 5MB</small>
                                                </div>
                                            )}
                                            <input
                                                id="profileInput"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                style={{ display: 'none' }}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid-2">
                                        <div>
                                            <label className="staff-form-label">Staff Name *</label>
                                            <input
                                                type="text"
                                                className="staff-form-input"
                                                name="staffName"
                                                value={formData.staffName}
                                                onChange={handleInputChange}
                                                required
                                            />
                                            {errors.staffName && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.staffName}</span>}
                                        </div>
                                        <div>
                                            <label className="staff-form-label">Sex *</label>
                                            <select
                                                className="staff-form-select"
                                                name="sex"
                                                value={formData.sex}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid-2">
                                        <div>
                                            <label className="staff-form-label">Email</label>
                                            <input
                                                type="email"
                                                className="staff-form-input"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                            />
                                            {errors.email && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.email}</span>}
                                        </div>
                                        <div>
                                            <label className="staff-form-label">Phone</label>
                                            <input
                                                type="tel"
                                                className="staff-form-input"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid-2">
                                        <div>
                                            <label className="staff-form-label">Department</label>
                                            <input
                                                type="text"
                                                className="staff-form-input"
                                                name="department"
                                                value={formData.department}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                        <div>
                                            <label className="staff-form-label">Salary *</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="staff-form-input"
                                                name="salary"
                                                value={formData.salary}
                                                onChange={handleInputChange}
                                                required
                                            />
                                            {errors.salary && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.salary}</span>}
                                        </div>
                                    </div>

                                    <div className="grid-2">
                                        <div>
                                            <label className="staff-form-label">Hired Date *</label>
                                            <input
                                                type="date"
                                                className="staff-form-input"
                                                name="hiredDate"
                                                value={formData.hiredDate}
                                                onChange={handleInputChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="staff-form-label">Address</label>
                                        <textarea
                                            className="staff-form-input"
                                            name="address"
                                            rows="3"
                                            value={formData.address}
                                            onChange={handleInputChange}
                                            style={{ resize: 'vertical' }}
                                        ></textarea>
                                    </div>

                                    <div className="staff-modal-footer" style={{ marginTop: '1.5rem', padding: '1.5rem 0 0 0' }}>
                                        <button type="button" className="staff-btn-secondary" onClick={closeModal}>
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="staff-btn-primary"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                                                    {modalMode === 'add' ? 'Adding...' : 'Updating...'}
                                                </>
                                            ) : (
                                                modalMode === 'add' ? 'Add Staff' : 'Update Staff'
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>

                        {modalMode === 'view' && (
                            <div className="staff-modal-footer">
                                <button className="staff-btn-secondary" onClick={closeModal}>Close</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffManagement;