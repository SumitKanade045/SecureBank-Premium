
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8080/admin';

function AdminProfileRequests() {

    const navigate = useNavigate();

    const [requests, setRequests] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [filter, setFilter] = useState('PENDING');
    const [remarks, setRemarks] = useState({});
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

            loadData();

        } catch (err) {

            localStorage.removeItem('bankUser');
            navigate('/admin/login');

        }

    }, [navigate]);

    // LOAD PROFILE REQUESTS AND CUSTOMERS
    const loadData = async () => {

        try {

            setLoading(true);
            setError('');

            const [requestResponse, customerResponse] = await Promise.all([

                axios.get(`${API}/viewAllProfileRequest`),

                axios.get(`${API}/viewAllCustomers`)

            ]);

            const requestData = Array.isArray(requestResponse.data)
                ? requestResponse.data
                : [];

            const customerData = Array.isArray(customerResponse.data)
                ? customerResponse.data
                : [];

            requestData.sort((a, b) =>
                new Date(b.requestedAt || 0) - new Date(a.requestedAt || 0)
            );

            setRequests(requestData);
            setCustomers(customerData);

        } catch (err) {

            console.error('Profile request loading error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load profile request information.'
            );

        } finally {

            setLoading(false);

        }
    };

    // FIND CUSTOMER USING ACCOUNT NUMBER
    const getCustomer = (request) => {

        return customers.find(customer =>
            String(customer.accountNumber) === String(request.accountNumber)
        );
    };

    // PARSE REQUESTED CHANGES
    const getRequestedChanges = (request) => {

        if (!request.requestedChanges) {
            return {};
        }

        if (typeof request.requestedChanges === 'object') {
            return request.requestedChanges;
        }

        try {

            return JSON.parse(request.requestedChanges);

        } catch (err) {

            console.error('Invalid requested changes:', err);

            return {};

        }
    };

    // FORMAT DATE
    const formatDate = (date) => {

        if (!date) {
            return 'Date unavailable';
        }

        const parsed = new Date(date);

        return isNaN(parsed.getTime())
            ? 'Date unavailable'
            : parsed.toLocaleString('en-IN');

    };

    // PROCESS REQUEST
    const processRequest = async (request, action) => {

        if (String(request.status).toUpperCase() !== 'PENDING') {

            setError('This request has already been reviewed.');

            return;
        }

        const remark = (remarks[request.id] || '').trim();

        if (action === 'REJECTED' && !remark) {

            setError('Enter a reason before rejecting a request.');

            return;
        }

        if (!window.confirm(
            `Confirm ${action.toLowerCase()} of this profile request?`
        )) {
            return;
        }

        try {

            setProcessingId(request.id);
            setError('');
            setSuccess('');

            const customer = getCustomer(request);

            if (!customer) {
                throw new Error('Customer account not found.');
            }

            // APPROVE REQUEST
            if (action === 'APPROVED') {

                const allowedFields = [
                    'fullName',
                    'phone',
                    'address',
                    'city',
                    'state',
                    'pincode',
                    'occupation'
                ];

                const requestedChanges = getRequestedChanges(request);

                const safeChanges = {};

                Object.keys(requestedChanges).forEach(field => {

                    if (allowedFields.includes(field)) {
                        safeChanges[field] = requestedChanges[field];
                    }

                });

                if (Object.keys(safeChanges).length === 0) {

                    throw new Error(
                        'This request contains no valid profile changes.'
                    );

                }

                // CHECK DUPLICATE PHONE NUMBER
                if (safeChanges.phone) {

                    const duplicatePhone = customers.find(item =>

                        String(item.id) !== String(customer.id) &&

                        String(item.phone || '').trim() ===
                        String(safeChanges.phone).trim()

                    );

                    if (duplicatePhone) {

                        throw new Error(
                            'This phone number already belongs to another customer.'
                        );

                    }
                }

                // UPDATE CUSTOMER USING SPRING BOOT API
                const updatedCustomerData = {
                    ...safeChanges
                };

                const customerResponse = await axios.put(
                    `${API}/updateCustomer/${customer.id}`,
                    updatedCustomerData
                );

                if (!customerResponse.data) {
                    throw new Error('Unable to update customer information.');
                }

                setCustomers(previous =>
                    previous.map(item =>

                        String(item.id) === String(customer.id)
                            ? { ...item, ...customerResponse.data }
                            : item

                    )
                );

            }

            const finalRemark = remark || (
                action === 'APPROVED'
                    ? 'Profile changes approved by administrator.'
                    : 'Request rejected by administrator.'
            );

            // UPDATE REQUEST STATUS
            // This endpoint must be implemented in your backend.
            await axios.patch(
                `${API}/processProfileRequest/${request.id}/${action}`,
                {
                    adminRemark: finalRemark
                }
            );

            const reviewedAt = new Date().toISOString();

            setRequests(previous =>
                previous.map(item =>

                    String(item.id) === String(request.id)
                        ? {
                            ...item,
                            status: action,
                            adminRemark: finalRemark,
                            reviewedAt: reviewedAt
                        }
                        : item

                )
            );

            setSuccess(
                action === 'APPROVED'
                    ? 'Profile request approved successfully.'
                    : 'Profile request rejected successfully.'
            );

            setRemarks(previous => ({
                ...previous,
                [request.id]: ''
            }));

        } catch (err) {

            console.error('Profile request processing error:', err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                err.message ||
                'Unable to process request.'
            );

        } finally {

            setProcessingId(null);

        }
    };

    // REQUEST COUNTS
    const pending = requests.filter(request =>
        String(request.status).toUpperCase() === 'PENDING'
    ).length;

    const approved = requests.filter(request =>
        String(request.status).toUpperCase() === 'APPROVED'
    ).length;

    const rejected = requests.filter(request =>
        String(request.status).toUpperCase() === 'REJECTED'
    ).length;

    // FILTER REQUESTS
    const filteredRequests = requests.filter(request => {

        const status = String(request.status || '').toUpperCase();

        return filter === 'ALL' || status === filter;

    });

    return (

        <div className="admin-page">

            {/* PAGE HEADER */}
            <section className="admin-page-hero">

                <div className="container">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                        <div>

                            <span className="admin-eyebrow">
                                ADMINISTRATION / REQUESTS
                            </span>

                            <h1>Profile Change Requests</h1>

                            <p>
                                Review and approve customer information changes.
                            </p>

                        </div>

                        <div className="d-flex gap-2">

                            <Link
                                to="/admin/dashboard"
                                className="admin-secondary-btn"
                            >
                                <i className="bi bi-arrow-left"></i>
                                Dashboard
                            </Link>

                            <button
                                className="admin-secondary-btn"
                                onClick={loadData}
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-clockwise"></i>
                                Refresh
                            </button>

                        </div>

                    </div>

                </div>

            </section>

            <div className="container admin-content">

                {error && (
                    <div className="alert alert-danger">
                        {typeof error === 'string' ? error : 'Unable to process request.'}
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        {success}
                    </div>
                )}

                {/* STATISTICS */}
                <div className="row g-3 mb-4">

                    <div className="col-md-4">

                        <div className="admin-stat-card">

                            <span>Pending Requests</span>

                            <h3>{pending}</h3>

                            <i className="bi bi-hourglass-split"></i>

                        </div>

                    </div>

                    <div className="col-md-4">

                        <div className="admin-stat-card">

                            <span>Approved Requests</span>

                            <h3>{approved}</h3>

                            <i className="bi bi-check-circle-fill"></i>

                        </div>

                    </div>

                    <div className="col-md-4">

                        <div className="admin-stat-card">

                            <span>Rejected Requests</span>

                            <h3>{rejected}</h3>

                            <i className="bi bi-x-circle-fill"></i>

                        </div>

                    </div>

                </div>

                {/* REQUEST INBOX */}
                <div className="admin-panel">

                    <div className="admin-panel-heading">

                        <div>

                            <h4>Request Inbox</h4>

                            <p>
                                Review customer-submitted profile changes.
                            </p>

                        </div>

                        <select
                            className="form-select admin-select"
                            style={{ maxWidth: '210px' }}
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >

                            <option value="PENDING">Pending</option>

                            <option value="APPROVED">Approved</option>

                            <option value="REJECTED">Rejected</option>

                            <option value="ALL">All Requests</option>

                        </select>

                    </div>

                    {loading ? (

                        <div className="admin-empty">

                            <div className="spinner-border text-primary"></div>

                            <p>Loading requests...</p>

                        </div>

                    ) : filteredRequests.length === 0 ? (

                        <div className="admin-empty">

                            <i className="bi bi-inbox"></i>

                            <h5>No requests found</h5>

                            <p>There are no requests in this category.</p>

                        </div>

                    ) : (

                        <div className="d-grid gap-4">

                            {filteredRequests.map(request => {

                                const customer = getCustomer(request);

                                const changes = getRequestedChanges(request);

                                const status = String(
                                    request.status || ''
                                ).toUpperCase();

                                return (

                                    <div
                                        className="admin-request-card"
                                        key={request.id}
                                    >

                                        {/* REQUEST DETAILS */}
                                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">

                                            <div>

                                                <span className="admin-eyebrow">
                                                    REQUEST #{request.id}
                                                </span>

                                                <h5 className="mt-2 mb-1">
                                                    {request.customerName ||
                                                        customer?.fullName ||
                                                        'Customer not found'}
                                                </h5>

                                                <p className="text-secondary mb-1">
                                                    Account: {request.accountNumber || '-'}
                                                </p>

                                                <small className="text-secondary">
                                                    Submitted: {formatDate(request.requestedAt)}
                                                </small>

                                            </div>

                                            <span className={`admin-status ${
                                                status === 'PENDING'
                                                    ? 'is-pending'
                                                    : status === 'APPROVED'
                                                        ? 'is-active'
                                                        : 'is-inactive'
                                            }`}>
                                                {status || 'UNKNOWN'}
                                            </span>

                                        </div>

                                        {/* REQUESTED CHANGES */}
                                        <div className="admin-change-table">

                                            <div className="admin-change-header">

                                                <span>Field</span>

                                                <span>Current Value</span>

                                                <span>Requested Value</span>

                                            </div>

                                            {Object.entries(changes).length === 0 ? (

                                                <div className="admin-change-row">
                                                    <span>No requested changes available.</span>
                                                </div>

                                            ) : (

                                                Object.entries(changes).map(([field, value]) => (

                                                    <div
                                                        className="admin-change-row"
                                                        key={field}
                                                    >

                                                        <strong className="text-capitalize">
                                                            {field.replace(/([A-Z])/g, ' $1')}
                                                        </strong>

                                                        <span>
                                                            {customer?.[field] ?? '-'}
                                                        </span>

                                                        <span className="admin-new-value">
                                                            {String(value ?? '')}
                                                        </span>

                                                    </div>

                                                ))

                                            )}

                                        </div>

                                        {/* CUSTOMER REASON */}
                                        <div className="admin-reason-box mt-3">

                                            <strong>Customer's reason</strong>

                                            <p>
                                                {request.reason || 'No reason provided.'}
                                            </p>

                                        </div>

                                        {/* PENDING ACTIONS */}
                                        {status === 'PENDING' ? (

                                            <>

                                                <label className="form-label mt-3">
                                                    Administrator Remark
                                                </label>

                                                <textarea
                                                    rows="2"
                                                    className="form-control admin-form-control"
                                                    placeholder="Enter approval remark or rejection reason..."
                                                    value={remarks[request.id] || ''}
                                                    onChange={e => {

                                                        setRemarks(previous => ({
                                                            ...previous,
                                                            [request.id]: e.target.value
                                                        }));

                                                    }}
                                                />

                                                <div className="d-flex justify-content-end gap-2 mt-3 flex-wrap">

                                                    <button
                                                        className="admin-danger-btn"
                                                        disabled={processingId === request.id}
                                                        onClick={() => processRequest(request, 'REJECTED')}
                                                    >

                                                        <i className="bi bi-x-circle me-2"></i>

                                                        {processingId === request.id
                                                            ? 'Processing...'
                                                            : 'Reject'}

                                                    </button>

                                                    <button
                                                        className="admin-primary-btn"
                                                        disabled={processingId === request.id}
                                                        onClick={() => processRequest(request, 'APPROVED')}
                                                    >

                                                        <i className="bi bi-check-circle me-2"></i>

                                                        {processingId === request.id
                                                            ? 'Processing...'
                                                            : 'Approve Changes'}

                                                    </button>

                                                </div>

                                            </>

                                        ) : (

                                            <div className="admin-reason-box mt-3">

                                                <strong>Administrator Remark</strong>

                                                <p>
                                                    {request.adminRemark || 'No remark provided.'}
                                                </p>

                                                <small>
                                                    Reviewed: {formatDate(request.reviewedAt)}
                                                </small>

                                            </div>

                                        )}

                                    </div>

                                );

                            })}

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}

export default AdminProfileRequests;
