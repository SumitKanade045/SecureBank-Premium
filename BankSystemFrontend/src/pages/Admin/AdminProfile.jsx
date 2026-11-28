
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8080/admin';

function AdminProfile() {

    const navigate = useNavigate();

    const [admin, setAdmin] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [passwordMode, setPasswordMode] = useState(false);
    const [showPasswords, setShowPasswords] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [form, setForm] = useState({
        fullName: '',
        email: ''
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {

        const savedUser = localStorage.getItem('bankUser');

        if (!savedUser) {
            navigate('/admin/login');
            return;
        }

        try {
            const user = JSON.parse(savedUser);

            if (user.role !== 'ADMIN') {
                navigate('/customer/dashboard');
                return;
            }

            if (!user.id) {
                setError('Admin ID not found. Please login again.');
                setLoading(false);
                return;
            }

            loadAdmin(user.id);

        } catch (err) {
            localStorage.removeItem('bankUser');
            navigate('/admin/login');
        }

    }, [navigate]);

    // LOAD ADMIN PROFILE
    const loadAdmin = async (id) => {

        try {
            setLoading(true);
            setError('');

            // This endpoint must be added to AdminController.
            const response = await axios.get(
                `${API}/findAdminById/${id}`
            );

            if (!response.data) {
                setAdmin(null);
                setError('Administrator profile not found.');
                return;
            }

            setAdmin(response.data);

            setForm({
                fullName: response.data.fullName || '',
                email: response.data.email || ''
            });

        } catch (err) {
            console.error('Admin profile loading error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load administrator profile.'
            );

        } finally {
            setLoading(false);
        }
    };

    // HANDLE FORM INPUT
    const updateForm = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    // UPDATE ADMIN PROFILE
    const saveProfile = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (!form.fullName.trim() || !form.email.trim()) {
            setError('Name and email are required.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            setError('Enter a valid email address.');
            return;
        }

        try {

            setSaving(true);

            const updatedData = {
                fullName: form.fullName.trim(),
                email: form.email.trim()
            };

            // This endpoint must be added to AdminController.
            const response = await axios.put(
                `${API}/updateAdmin/${admin.id}`,
                updatedData
            );

            const updatedAdmin = response.data;

            setAdmin(updatedAdmin);

            // Update logged-in admin information.
            const savedUser = JSON.parse(
                localStorage.getItem('bankUser')
            );

            localStorage.setItem('bankUser', JSON.stringify({
                ...savedUser,
                id: updatedAdmin.id,
                fullName: updatedAdmin.fullName,
                email: updatedAdmin.email,
                role: updatedAdmin.role
            }));

            window.dispatchEvent(new Event('authChanged'));

            setForm({
                fullName: updatedAdmin.fullName || '',
                email: updatedAdmin.email || ''
            });

            setEditMode(false);

            setSuccess('Administrator profile updated successfully.');

        } catch (err) {

            console.error('Admin profile update error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to update administrator profile.'
            );

        } finally {
            setSaving(false);
        }
    };

    // CHANGE ADMIN PASSWORD
    const changePassword = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (!passwordForm.currentPassword ||
            !passwordForm.newPassword ||
            !passwordForm.confirmPassword) {

            setError('Please fill all password fields.');
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setError('New password must contain at least 8 characters.');
            return;
        }

        if (
            !/[A-Z]/.test(passwordForm.newPassword) ||
            !/[a-z]/.test(passwordForm.newPassword) ||
            !/[0-9]/.test(passwordForm.newPassword)
        ) {
            setError('Password must contain uppercase, lowercase and a number.');
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setError('New password and confirmation do not match.');
            return;
        }

        if (passwordForm.currentPassword === passwordForm.newPassword) {
            setError('New password must be different from current password.');
            return;
        }

        try {

            setSaving(true);

            // Verify current password using your existing login API.
            const verifyResponse = await axios.get(
                `${API}/login/${encodeURIComponent(admin.email)}/${encodeURIComponent(passwordForm.currentPassword)}`
            );

            if (
                !verifyResponse.data ||
                String(verifyResponse.data.id) !== String(admin.id)
            ) {
                setError('Current password is incorrect.');
                return;
            }

            // Existing endpoint from your AdminController.
            const response = await axios.patch(
                `${API}/changePassword/${admin.id}/${encodeURIComponent(passwordForm.newPassword)}`
            );

            if (
                typeof response.data === 'string' &&
                response.data.toLowerCase().includes('not found')
            ) {
                setError(response.data);
                return;
            }

            setPasswordForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });

            setPasswordMode(false);
            setShowPasswords(false);

            setSuccess('Administrator password updated successfully.');

        } catch (err) {

            console.error('Password update error:', err);

            if (err.response?.status === 404 || err.response?.status === 401) {
                setError('Current password is incorrect or admin was not found.');
            } else {
                setError(
                    err.response?.data?.message ||
                    'Unable to update password.'
                );
            }

        } finally {
            setSaving(false);
        }
    };

    // LOGOUT
    const logout = () => {

        localStorage.removeItem('bankUser');

        window.dispatchEvent(new Event('authChanged'));

        navigate('/admin/login');
    };

    // LOADING SCREEN
    if (loading) {
        return (
            <div className="admin-page">
                <div className="admin-empty">
                    <div className="spinner-border text-primary"></div>
                    <p>Loading administrator profile...</p>
                </div>
            </div>
        );
    }

    // PROFILE NOT FOUND
    if (!admin) {
        return (
            <div className="container py-5">

                <div className="alert alert-danger">
                    {error || 'Administrator profile not found.'}
                </div>

                <Link to="/admin/dashboard" className="admin-primary-btn">
                    Back to Dashboard
                </Link>

            </div>
        );
    }

    return (
        <div className="admin-page">

            {/* PAGE HEADER */}
            <section className="admin-page-hero">

                <div className="container">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                        <div>
                            <span className="admin-eyebrow">
                                ADMINISTRATION / ACCOUNT
                            </span>

                            <h1>Administrator Profile</h1>

                            <p>
                                Manage your administrator account information.
                            </p>
                        </div>

                        <Link
                            to="/admin/dashboard"
                            className="admin-secondary-btn"
                        >
                            <i className="bi bi-arrow-left"></i> Dashboard
                        </Link>

                    </div>

                </div>

            </section>

            <div className="container admin-content">

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                <div className="row g-4">

                    {/* ADMIN PROFILE CARD */}
                    <div className="col-lg-4">

                        <div className="admin-panel admin-profile-card">

                            <div className="admin-profile-avatar">
                                <i className="bi bi-person-fill-lock"></i>
                            </div>

                            <h3>{admin.fullName}</h3>

                            <p>{admin.email}</p>

                            <span className="admin-status is-active">
                                <i className="bi bi-shield-check me-1"></i>
                                {admin.role}
                            </span>

                            <div className="admin-profile-info mt-4">

                                <div>
                                    <small>Administrator ID</small>
                                    <strong>{admin.id}</strong>
                                </div>

                                <div>
                                    <small>Account Status</small>
                                    <strong>{admin.status}</strong>
                                </div>

                            </div>

                            <button
                                className="admin-danger-btn w-100 justify-content-center mt-4"
                                onClick={logout}
                            >
                                <i className="bi bi-box-arrow-right"></i>
                                Logout
                            </button>

                        </div>

                    </div>

                    {/* PROFILE AND SECURITY SETTINGS */}
                    <div className="col-lg-8">

                        {/* PERSONAL INFORMATION */}
                        <div className="admin-panel mb-4">

                            <div className="admin-panel-heading">

                                <div>
                                    <h4>Personal Information</h4>

                                    <p>
                                        Update your administrator contact details.
                                    </p>
                                </div>

                                {!editMode && (
                                    <button
                                        className="admin-primary-btn"
                                        onClick={() => {
                                            setEditMode(true);
                                            setError('');
                                            setSuccess('');
                                        }}
                                    >
                                        <i className="bi bi-pencil me-2"></i>
                                        Edit Profile
                                    </button>
                                )}

                            </div>

                            <form onSubmit={saveProfile}>

                                <div className="row g-3">

                                    <div className="col-md-6">

                                        <label className="form-label">
                                            Full Name
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control admin-form-control"
                                            name="fullName"
                                            value={form.fullName}
                                            onChange={updateForm}
                                            disabled={!editMode}
                                            required
                                        />

                                    </div>

                                    <div className="col-md-6">

                                        <label className="form-label">
                                            Email Address
                                        </label>

                                        <input
                                            type="email"
                                            className="form-control admin-form-control"
                                            name="email"
                                            value={form.email}
                                            onChange={updateForm}
                                            disabled={!editMode}
                                            required
                                        />

                                    </div>

                                </div>

                                {editMode && (

                                    <div className="d-flex justify-content-end gap-2 mt-4">

                                        <button
                                            type="button"
                                            className="admin-secondary-btn"
                                            onClick={() => {

                                                setEditMode(false);

                                                setForm({
                                                    fullName: admin.fullName || '',
                                                    email: admin.email || ''
                                                });

                                                setError('');
                                            }}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="admin-primary-btn"
                                            disabled={saving}
                                        >
                                            {saving ? 'Saving...' : 'Save Changes'}
                                        </button>

                                    </div>

                                )}

                            </form>

                        </div>

                        {/* SECURITY SETTINGS */}
                        <div className="admin-panel">

                            <div className="admin-panel-heading">

                                <div>
                                    <h4>Security Settings</h4>

                                    <p>
                                        Change your administrator login password.
                                    </p>
                                </div>

                                {!passwordMode && (
                                    <button
                                        className="admin-secondary-btn"
                                        onClick={() => {
                                            setPasswordMode(true);
                                            setError('');
                                            setSuccess('');
                                        }}
                                    >
                                        <i className="bi bi-key me-2"></i>
                                        Change Password
                                    </button>
                                )}

                            </div>

                            {passwordMode ? (

                                <form onSubmit={changePassword}>

                                    {[
                                        ['currentPassword', 'Current Password'],
                                        ['newPassword', 'New Password'],
                                        ['confirmPassword', 'Confirm New Password']
                                    ].map(([name, label]) => (

                                        <div className="mb-3" key={name}>

                                            <label className="form-label">
                                                {label}
                                            </label>

                                            <input
                                                type={showPasswords ? 'text' : 'password'}
                                                className="form-control admin-form-control"
                                                value={passwordForm[name]}
                                                onChange={e => {
                                                    setPasswordForm(previous => ({
                                                        ...previous,
                                                        [name]: e.target.value
                                                    }));
                                                }}
                                                required
                                            />

                                        </div>

                                    ))}

                                    <div className="form-check mb-3">

                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            id="showAdminPasswords"
                                            checked={showPasswords}
                                            onChange={e => setShowPasswords(e.target.checked)}
                                        />

                                        <label
                                            className="form-check-label"
                                            htmlFor="showAdminPasswords"
                                        >
                                            Show passwords
                                        </label>

                                    </div>

                                    <div className="d-flex justify-content-end gap-2">

                                        <button
                                            type="button"
                                            className="admin-secondary-btn"
                                            onClick={() => {

                                                setPasswordMode(false);
                                                setShowPasswords(false);

                                                setPasswordForm({
                                                    currentPassword: '',
                                                    newPassword: '',
                                                    confirmPassword: ''
                                                });

                                                setError('');
                                            }}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="admin-primary-btn"
                                            disabled={saving}
                                        >
                                            {saving ? 'Updating...' : 'Update Password'}
                                        </button>

                                    </div>

                                </form>

                            ) : (

                                <div className="admin-security-notice">

                                    <i className="bi bi-shield-lock-fill"></i>

                                    <div>
                                        <strong>Your administrator account</strong>

                                        <p>
                                            Keep your password private. Your current
                                            demo backend uses plain-text password
                                            comparison. Use password hashing and
                                            proper authentication before production.
                                        </p>
                                    </div>

                                </div>

                            )}

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default AdminProfile;
