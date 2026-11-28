
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080';

function Profile() {
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [requests, setRequests] = useState([]);

    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        occupation: '',
        reason: '',
        password: ''
    });

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(false);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [historyError, setHistoryError] = useState('');

    useEffect(() => {
        loadProfile();
    }, []);

    // Load customer profile
    const loadProfile = async () => {
        try {
            setLoading(true);
            setError('');

            const savedUser = localStorage.getItem('bankUser');

            if (!savedUser) {
                navigate('/login');
                return;
            }

            const user = JSON.parse(savedUser);

            if (user.role?.toUpperCase() === 'ADMIN') {
                navigate('/admin/dashboard');
                return;
            }

            if (!user.id) {
                setError('Customer login information is incomplete.');
                return;
            }

            // Get customer details
            const response = await axios.get(
                `${API_URL}/customer/getCustomerBy/${user.id}`
            );

            const customerData = response.data;

            if (!customerData) {
                setError('Customer profile not found.');
                return;
            }

            setCustomer(customerData);

            setFormData({
                fullName: customerData.fullName || '',
                phone: customerData.phone || '',
                address: customerData.address || '',
                city: customerData.city || '',
                state: customerData.state || '',
                pincode: customerData.pincode || '',
                occupation: customerData.occupation || '',
                reason: '',
                password: ''
            });

            // Load history separately
            await loadRequestHistory(customerData.accountNumber);

        } catch (err) {
            console.error('Profile Loading Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load your profile. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Load profile request history
    const loadRequestHistory = async (accountNumber) => {
        try {
            setHistoryLoading(true);
            setHistoryError('');

            const response = await axios.get(
                `${API_URL}/customer/profileRequests/${encodeURIComponent(accountNumber)}`
            );

            const requestList = Array.isArray(response.data)
                ? response.data
                : [];

            requestList.sort((a, b) => {
                return new Date(b.requestedAt || 0) -
                    new Date(a.requestedAt || 0);
            });

            setRequests(requestList);

        } catch (err) {
            console.error('Request History Error:', err);

            setRequests([]);

            setHistoryError(
                err.response?.status === 404
                    ? 'Request history API was not found. Please check CustomerController.'
                    : 'Unable to load request history. Please try again.'
            );
        } finally {
            setHistoryLoading(false);
        }
    };

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Open edit form
    const openEditForm = () => {
        setMessage('');
        setError('');

        setFormData({
            fullName: customer.fullName || '',
            phone: customer.phone || '',
            address: customer.address || '',
            city: customer.city || '',
            state: customer.state || '',
            pincode: customer.pincode || '',
            occupation: customer.occupation || '',
            reason: '',
            password: ''
        });

        setShowForm(true);
    };

    // Submit profile edit request
    const handleRequest = async (event) => {
        event.preventDefault();

        setMessage('');
        setError('');

        if (submitting) {
            return;
        }

        if (!customer) {
            setError('Customer details are not available.');
            return;
        }

        // Validate fields
        if (!formData.fullName.trim()) {
            setError('Please enter your full name.');
            return;
        }

        if (!/^[6-9][0-9]{9}$/.test(formData.phone.trim())) {
            setError('Enter a valid 10-digit mobile number.');
            return;
        }

        if (!formData.address.trim()) {
            setError('Please enter your address.');
            return;
        }

        if (!formData.city.trim() || !formData.state.trim()) {
            setError('Please enter your city and state.');
            return;
        }

        if (!/^[0-9]{6}$/.test(formData.pincode.trim())) {
            setError('Enter a valid 6-digit PIN code.');
            return;
        }

        if (!formData.occupation.trim()) {
            setError('Please enter your occupation.');
            return;
        }

        if (!formData.reason.trim()) {
            setError('Please provide a reason for the profile update.');
            return;
        }

        if (!formData.password.trim()) {
            setError('Please enter your account password.');
            return;
        }

        // Find changed fields
        const editableFields = [
            'fullName',
            'phone',
            'address',
            'city',
            'state',
            'pincode',
            'occupation'
        ];

        const requestedChanges = {};

        editableFields.forEach((field) => {
            const newValue = String(formData[field] || '').trim();
            const oldValue = String(customer[field] || '').trim();

            if (newValue !== oldValue) {
                requestedChanges[field] = newValue;
            }
        });

        if (Object.keys(requestedChanges).length === 0) {
            setError('You have not changed any profile details.');
            return;
        }

        // Check pending request
        const pendingRequest = requests.find(
            (request) =>
                String(request.status || '').toUpperCase() === 'PENDING'
        );

        if (pendingRequest) {
            setError(
                'You already have a pending request. Please wait for admin approval.'
            );
            return;
        }

        try {
            setSubmitting(true);

            const requestData = {
                requestedChanges: JSON.stringify(requestedChanges),
                reason: formData.reason.trim()
            };

            // Submit request to Spring Boot
            const response = await axios.post(
                `${API_URL}/customer/createProfileRequest/${encodeURIComponent(customer.accountNumber)}/${encodeURIComponent(formData.password)}`,
                requestData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            const result = response.data;

            if (
                typeof result === 'string' &&
                result.toLowerCase().includes('successfully')
            ) {
                setMessage(result);
                setShowForm(false);

                setFormData((previousData) => ({
                    ...previousData,
                    reason: '',
                    password: ''
                }));

                // Refresh request history
                await loadRequestHistory(customer.accountNumber);

            } else {
                setError(
                    typeof result === 'string'
                        ? result
                        : 'Your profile request could not be submitted.'
                );
            }

        } catch (err) {
            console.error('Profile Request Error:', err);

            if (err.response) {
                setError(
                    typeof err.response.data === 'string'
                        ? err.response.data
                        : err.response.data?.message ||
                        'Backend rejected your profile request.'
                );
            } else if (err.request) {
                setError(
                    'Unable to connect to the backend. Please check Spring Boot.'
                );
            } else {
                setError(err.message || 'Something went wrong.');
            }

        } finally {
            setSubmitting(false);
        }
    };

    // Parse requested changes
    const getRequestedChanges = (value) => {
        if (!value) {
            return {};
        }

        if (typeof value === 'object') {
            return value;
        }

        try {
            return JSON.parse(value);
        } catch (err) {
            console.error('Invalid requestedChanges JSON:', err);
            return {};
        }
    };

    // Format date
    const formatDate = (dateValue) => {
        if (!dateValue) {
            return 'N/A';
        }

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return 'N/A';
        }

        return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Status badge
    const getStatusClass = (status) => {
        const value = String(status || '').toUpperCase();

        if (value === 'APPROVED') {
            return 'badge bg-success';
        }

        if (value === 'REJECTED') {
            return 'badge bg-danger';
        }

        return 'badge bg-warning text-dark';
    };

    // Loading screen
    if (loading) {
        return (
            <div className="container text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading profile...</p>
            </div>
        );
    }

    // Profile not found
    if (!customer) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">
                    {error || 'Customer profile not found.'}
                </div>

                <Link to="/login" className="btn btn-primary">
                    Login Again
                </Link>
            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* Page Header */}
            <section className="inner-hero">
                <div className="container">
                    <span className="hero-tag">
                        <i className="bi bi-person-circle me-2"></i>
                        CUSTOMER ACCOUNT
                    </span>

                    <h1>My Profile</h1>

                    <p>
                        View your account details and request profile changes.
                    </p>
                </div>
            </section>

            <div className="container py-5">

                {message && (
                    <div className="alert alert-success">
                        <i className="bi bi-check-circle me-2"></i>
                        {message}
                    </div>
                )}

                {error && (
                    <div className="alert alert-danger">
                        <i className="bi bi-exclamation-circle me-2"></i>
                        {error}
                    </div>
                )}

                {/* Personal Information */}
                <div className="money-form-card mb-4">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                        <div>
                            <h4 className="fw-bold mb-1">
                                <i className="bi bi-person-vcard me-2"></i>
                                Personal Information
                            </h4>

                            <p className="text-muted mb-0">
                                Your currently registered account information
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                                if (showForm) {
                                    setShowForm(false);
                                    setError('');
                                } else {
                                    openEditForm();
                                }
                            }}
                        >
                            <i className="bi bi-pencil-square me-2"></i>

                            {showForm
                                ? 'Close Request Form'
                                : 'Request Profile Edit'}
                        </button>

                    </div>

                    <div className="row g-4">

                        <div className="col-md-6">
                            <label className="text-muted">Full Name</label>
                            <h6 className="mt-2">{customer.fullName}</h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">Email Address</label>
                            <h6 className="mt-2">{customer.email}</h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">Mobile Number</label>
                            <h6 className="mt-2">{customer.phone}</h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">Account Type</label>
                            <h6 className="mt-2">{customer.accountType}</h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">Account Number</label>
                            <h6 className="mt-2">{customer.accountNumber}</h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">Occupation</label>
                            <h6 className="mt-2">
                                {customer.occupation || 'N/A'}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">Address</label>
                            <h6 className="mt-2">
                                {customer.address || 'N/A'}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">City</label>
                            <h6 className="mt-2">
                                {customer.city || 'N/A'}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">State</label>
                            <h6 className="mt-2">
                                {customer.state || 'N/A'}
                            </h6>
                        </div>

                        <div className="col-md-6">
                            <label className="text-muted">PIN Code</label>
                            <h6 className="mt-2">
                                {customer.pincode || 'N/A'}
                            </h6>
                        </div>

                    </div>
                </div>

                {/* Profile Edit Request Form */}
                {showForm && (
                    <div className="money-form-card mb-4">

                        <h4 className="fw-bold mb-2">
                            <i className="bi bi-pencil-square me-2"></i>
                            Request Profile Changes
                        </h4>

                        <p className="text-muted">
                            Your profile will only be updated after admin approval.
                        </p>

                        <form onSubmit={handleRequest}>

                            <div className="row g-3">

                                <div className="col-md-6">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        className="form-control"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Mobile Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-control"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        maxLength="10"
                                        required
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Address</label>
                                    <textarea
                                        name="address"
                                        className="form-control"
                                        rows="2"
                                        value={formData.address}
                                        onChange={handleChange}
                                        required
                                    ></textarea>
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        className="form-control"
                                        value={formData.city}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        className="form-control"
                                        value={formData.state}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-4">
                                    <label className="form-label">PIN Code</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        className="form-control"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        maxLength="6"
                                        required
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">Occupation</label>
                                    <input
                                        type="text"
                                        name="occupation"
                                        className="form-control"
                                        value={formData.occupation}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label">
                                        Reason for Profile Update
                                    </label>

                                    <textarea
                                        name="reason"
                                        className="form-control"
                                        rows="3"
                                        placeholder="Explain why you want to update your details..."
                                        value={formData.reason}
                                        onChange={handleChange}
                                        required
                                    ></textarea>
                                </div>

                                {/* Password field */}
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Confirm Account Password
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        placeholder="Enter your account password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <small className="text-muted">
                                        Required to verify your account before submitting.
                                    </small>
                                </div>

                            </div>

                            <div className="alert alert-info mt-4">
                                <i className="bi bi-info-circle me-2"></i>
                                Your submitted changes will not take effect
                                until an admin approves your request.
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-send me-2"></i>
                                        Submit Edit Request
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary ms-2"
                                onClick={() => {
                                    setShowForm(false);
                                    setError('');
                                }}
                                disabled={submitting}
                            >
                                Cancel
                            </button>

                        </form>
                    </div>
                )}

                {/* Request History */}
                <div className="money-form-card">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                        <h4 className="fw-bold mb-0">
                            <i className="bi bi-clock-history me-2"></i>
                            My Profile Edit Requests
                        </h4>

                        <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => loadRequestHistory(customer.accountNumber)}
                            disabled={historyLoading}
                        >
                            <i className="bi bi-arrow-clockwise me-2"></i>
                            {historyLoading ? 'Refreshing...' : 'Refresh'}
                        </button>

                    </div>

                    {historyError && (
                        <div className="alert alert-warning">
                            {historyError}
                        </div>
                    )}

                    {historyLoading ? (
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2">Loading request history...</p>
                        </div>
                    ) : requests.length === 0 ? (

                        <div className="text-center py-4">
                            <i className="bi bi-inbox display-4 text-muted"></i>

                            <h5 className="mt-3">No Requests Yet</h5>

                            <p className="text-muted mb-0">
                                Your profile edit request history will appear here.
                            </p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>
                                    <tr>
                                        <th>REQUEST DATE</th>
                                        <th>CHANGES</th>
                                        <th>REASON</th>
                                        <th>STATUS</th>
                                        <th>ADMIN REMARK</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {requests.map((request) => (
                                        <tr key={request.id}>

                                            <td>
                                                {formatDate(request.requestedAt)}
                                            </td>

                                            <td>
                                                {Object.entries(
                                                    getRequestedChanges(request.requestedChanges)
                                                ).map(([key, value]) => (
                                                    <div key={key}>
                                                        <strong>{key}:</strong> {String(value)}
                                                    </div>
                                                ))}
                                            </td>

                                            <td>
                                                {request.reason || 'N/A'}
                                            </td>

                                            <td>
                                                <span className={getStatusClass(request.status)}>
                                                    {request.status || 'PENDING'}
                                                </span>
                                            </td>

                                            <td>
                                                {request.adminRemark || 'Waiting for admin'}
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                        </div>
                    )}

                </div>

                {/* Back to Dashboard */}
                <div className="mt-4">
                    <Link
                        to="/customer/dashboard"
                        className="btn btn-outline-primary"
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Back to Dashboard
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default Profile;
