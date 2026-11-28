
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8080/admin';

const emptyForm = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    occupation: ''
};

function AdminCustomers() {

    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [sortBy, setSortBy] = useState('name');
    const [sortOrder, setSortOrder] = useState('asc');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [form, setForm] = useState(emptyForm);

    // Check admin login
    useEffect(() => {

        const savedUser = localStorage.getItem('bankUser');

        if (!savedUser) {
            navigate('/admin/login');
            return;
        }

        try {
            const admin = JSON.parse(savedUser);

            if (admin.role?.toUpperCase() !== 'ADMIN') {
                navigate('/customer/dashboard');
                return;
            }

            loadCustomers();

        } catch (err) {
            localStorage.removeItem('bankUser');
            navigate('/admin/login');
        }

    }, [navigate]);

    // GET: Fetch all customers
    const loadCustomers = async () => {

        try {
            setLoading(true);
            setError('');
            setSuccess('');

            const response = await axios.get(
                `${API}/viewAllCustomers`
            );

            setCustomers(
                Array.isArray(response.data) ? response.data : []
            );

        } catch (err) {
            console.error('Load customers error:', err);
            setError('Unable to load customer records. Please check the backend.');

        } finally {
            setLoading(false);
        }
    };

    // Open edit form
    const openEdit = (customer) => {

        setEditingCustomer(customer);

        setForm({
            fullName: customer.fullName || '',
            email: customer.email || '',
            phone: customer.phone || '',
            address: customer.address || '',
            city: customer.city || '',
            state: customer.state || '',
            pincode: customer.pincode || '',
            occupation: customer.occupation || ''
        });

        setError('');
        setSuccess('');
    };

    // Handle form input
    const handleFormChange = (e) => {

        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Normalize values for duplicate checking
    const normalizeEmail = (email) => {
        return String(email || '').trim().toLowerCase();
    };

    const normalizePhone = (phone) => {
        return String(phone || '').trim();
    };

    // PUT: Update customer details
    const saveCustomer = async (e) => {

        e.preventDefault();

        if (!editingCustomer) {
            return;
        }

        const fullName = form.fullName.trim();
        const email = form.email.trim();
        const phone = form.phone.trim();
        const pincode = form.pincode.trim();

        // Name validation
        if (!/^[A-Za-z\s.'-]{2,}$/.test(fullName)) {
            setError('Enter a valid customer name.');
            return;
        }

        // Email validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Enter a valid email address.');
            return;
        }

        // Phone validation
        if (!/^[6-9]\d{9}$/.test(phone)) {
            setError('Enter a valid 10-digit Indian mobile number.');
            return;
        }

        // PIN code validation
        if (pincode && !/^\d{6}$/.test(pincode)) {
            setError('PIN code must contain 6 digits.');
            return;
        }

        // Check duplicate email/mobile against OTHER customers only
        const duplicate = customers.find(customer => {

            // Skip the customer currently being edited
            if (
                String(customer.id) === String(editingCustomer.id)
            ) {
                return false;
            }

            const existingEmail = normalizeEmail(customer.email);
            const existingPhone = normalizePhone(customer.phone);

            const newEmail = normalizeEmail(email);
            const newPhone = normalizePhone(phone);

            return (
                (existingEmail !== '' && existingEmail === newEmail) ||
                (existingPhone !== '' && existingPhone === newPhone)
            );
        });

        if (duplicate) {

            if (normalizeEmail(duplicate.email) === normalizeEmail(email)) {
                setError('This email address is already used by another customer.');
            } else {
                setError('This mobile number is already used by another customer.');
            }

            return;
        }

        // Updated customer data
        const updatedCustomer = {
            fullName: fullName,
            email: email,
            phone: phone,
            address: form.address.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: pincode,
            occupation: form.occupation.trim()
        };

        try {

            setSaving(true);
            setError('');
            setSuccess('');

            const response = await axios.put(
                `${API}/updateCustomer/${editingCustomer.id}`,
                updatedCustomer,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (!response.data) {
                setError('Customer was not found or could not be updated.');
                return;
            }

            // Update customer list
            setCustomers(previous =>
                previous.map(customer =>
                    String(customer.id) === String(editingCustomer.id)
                        ? { ...customer, ...response.data }
                        : customer
                )
            );

            setEditingCustomer(null);
            setForm(emptyForm);

            setSuccess('Customer details updated successfully.');

        } catch (err) {

            console.error('Update customer error:', err);

            if (err.response?.status === 404) {
                setError('Customer not found.');
            } else if (err.response?.status === 409) {
                setError('Email or mobile number already exists.');
            } else {
                setError(
                    err.response?.data?.message ||
                    'Unable to update customer details.'
                );
            }

        } finally {
            setSaving(false);
        }
    };

    // PATCH: Activate or deactivate customer account
    const changeStatus = async (customer) => {

        const newStatus =
            customer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

        const confirmation = window.confirm(
            `Are you sure you want to ${newStatus.toLowerCase()} this account?`
        );

        if (!confirmation) {
            return;
        }

        try {

            setError('');
            setSuccess('');

            const response = await axios.patch(
                `${API}/changeAccountStatus/${customer.id}/${encodeURIComponent(newStatus)}`
            );

            setCustomers(previous =>
                previous.map(item =>
                    String(item.id) === String(customer.id)
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            setSuccess(
                response.data ||
                `Customer account ${newStatus.toLowerCase()} successfully.`
            );

        } catch (err) {

            console.error('Change status error:', err);
            setError('Unable to update customer account status.');

        }
    };

    // DELETE: Delete customer
    const deleteCustomer = async (customer) => {

        const confirmation = window.prompt(
            `This will permanently delete this customer.\n\nEnter account number to confirm:\n${customer.accountNumber}`
        );

        if (confirmation === null) {
            return;
        }

        if (confirmation.trim() !== customer.accountNumber) {
            setError('Account number did not match. Customer was not deleted.');
            setSuccess('');
            return;
        }

        try {

            setError('');
            setSuccess('');

            const response = await axios.delete(
                `${API}/deleteById/${customer.id}`
            );

            setCustomers(previous =>
                previous.filter(item =>
                    String(item.id) !== String(customer.id)
                )
            );

            setSelectedCustomer(null);
            setEditingCustomer(null);

            setSuccess(response.data || 'Customer deleted successfully.');

        } catch (err) {

            console.error('Delete customer error:', err);

            if (err.response?.status === 500) {
                setError(
                    'Customer could not be deleted. Check whether related transactions or profile requests are preventing deletion.'
                );
            } else {
                setError('Unable to delete customer.');
            }
        }
    };

    // Search and status filter
    const filteredCustomers = customers.filter(customer => {

        const query = search.toLowerCase();

        const matchesSearch = [
            customer.fullName,
            customer.email,
            customer.phone,
            customer.accountNumber
        ].some(value =>
            String(value || '').toLowerCase().includes(query)
        );

        const matchesStatus =
            statusFilter === 'ALL' ||
            customer.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Sort the filtered customers without changing the original customer list
    const sortedCustomers = [...filteredCustomers].sort((first, second) => {

        let result = 0;

        if (sortBy === 'name') {
            result = String(first.fullName || '').localeCompare(
                String(second.fullName || ''),
                'en',
                { sensitivity: 'base' }
            );
        } else if (sortBy === 'accountNumber') {
            result = String(first.accountNumber || '').localeCompare(
                String(second.accountNumber || ''),
                'en',
                { numeric: true, sensitivity: 'base' }
            );
        } else if (sortBy === 'balance') {
            result = Number(first.balance || 0) - Number(second.balance || 0);
        } else if (sortBy === 'createdAt') {
            const firstDate = first.createdAt ? new Date(first.createdAt).getTime() : 0;
            const secondDate = second.createdAt ? new Date(second.createdAt).getTime() : 0;
            result = firstDate - secondDate;
        } else if (sortBy === 'status') {
            result = String(first.status || '').localeCompare(
                String(second.status || ''),
                'en',
                { sensitivity: 'base' }
            );
        }

        return sortOrder === 'asc' ? result : -result;
    });

    // Currency formatting
    const money = (amount) =>
        Number(amount || 0).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR'
        });

    const activeCount = customers.filter(
        customer => customer.status === 'ACTIVE'
    ).length;

    const inactiveCount = customers.filter(
        customer => customer.status !== 'ACTIVE'
    ).length;

    return (
        <div className="admin-page">

            {/* PAGE HEADER */}
            <section className="admin-page-hero">
                <div className="container">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                        <div>
                            <span className="admin-eyebrow">
                                ADMINISTRATION / CUSTOMERS
                            </span>

                            <h1>Customer Management</h1>

                            <p>
                                Manage customer accounts and personal information.
                            </p>
                        </div>

                        <div className="d-flex gap-2 flex-wrap">

                            <Link
                                to="/admin/dashboard"
                                className="admin-secondary-btn"
                            >
                                <i className="bi bi-arrow-left"></i> Dashboard
                            </Link>

                            <button
                                className="admin-secondary-btn"
                                onClick={loadCustomers}
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-clockwise"></i> Refresh
                            </button>

                        </div>

                    </div>
                </div>
            </section>

            <div className="container admin-content">

                {/* ALERT MESSAGES */}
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

                {/* STATISTICS */}
                <div className="row g-3 mb-4">

                    <div className="col-md-4">
                        <div className="admin-stat-card">
                            <span>Total Customers</span>
                            <h3>{customers.length}</h3>
                            <i className="bi bi-people-fill"></i>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="admin-stat-card">
                            <span>Active Accounts</span>
                            <h3>{activeCount}</h3>
                            <i className="bi bi-person-check-fill"></i>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="admin-stat-card">
                            <span>Inactive Accounts</span>
                            <h3>{inactiveCount}</h3>
                            <i className="bi bi-person-x-fill"></i>
                        </div>
                    </div>

                </div>

                {/* CUSTOMER DIRECTORY */}
                <div className="admin-panel">

                    <div className="admin-panel-heading">

                        <div>
                            <h4>Customer Directory</h4>
                            <p>
                                Search, view, edit and manage customer accounts.
                            </p>
                        </div>

                        <span className="admin-count">
                            {filteredCustomers.length} records
                        </span>

                    </div>

                    {/* SEARCH, FILTER AND SORT */}
                    <div className="row g-3 mb-4">

                        <div className="col-lg-5">
                            <div className="admin-search-box">

                                <i className="bi bi-search"></i>

                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search customer, email, phone or account number..."
                                />

                            </div>
                        </div>

                        <div className="col-lg-3">

                            <select
                                className="form-select admin-select"
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                            >
                                <option value="ALL">All Accounts</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>

                        </div>

                        <div className="col-lg-3">

                            <select
                                className="form-select admin-select"
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                aria-label="Sort customers by"
                            >
                                <option value="name">Sort: Customer Name</option>
                                <option value="accountNumber">Sort: Account Number</option>
                                <option value="balance">Sort: Available Balance</option>
                                <option value="createdAt">Sort: Registration Date</option>
                                <option value="status">Sort: Account Status</option>
                            </select>

                        </div>

                        <div className="col-lg-1">
                            <button
                                type="button"
                                className="admin-secondary-btn w-100"
                                onClick={() => setSortOrder(previous =>
                                    previous === 'asc' ? 'desc' : 'asc'
                                )}
                                title={sortOrder === 'asc' ? 'Ascending order' : 'Descending order'}
                                aria-label={sortOrder === 'asc' ? 'Change to descending order' : 'Change to ascending order'}
                            >
                                <i className={`bi ${
                                    sortOrder === 'asc'
                                        ? 'bi-sort-up'
                                        : 'bi-sort-down'
                                }`}></i>
                            </button>
                        </div>

                    </div>

                    {/* CUSTOMER TABLE */}
                    {loading ? (

                        <div className="admin-empty">
                            <div className="spinner-border text-primary"></div>
                            <p>Loading customer records...</p>
                        </div>

                    ) : filteredCustomers.length === 0 ? (

                        <div className="admin-empty">
                            <i className="bi bi-people"></i>
                            <h5>No customers found</h5>
                            <p>Try another search or filter.</p>
                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table admin-table align-middle">

                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Account</th>
                                        <th>Account Type</th>
                                        <th>Balance</th>
                                        <th>Status</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {sortedCustomers.map(customer => (

                                        <tr key={customer.id}>

                                            <td>
                                                <div className="admin-customer-cell">

                                                    <div className="admin-avatar">
                                                        {(customer.fullName || 'C')
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>{customer.fullName}</strong>
                                                        <small>{customer.email}</small>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <strong>{customer.accountNumber}</strong>
                                                <small className="d-block text-secondary">
                                                    {customer.phone}
                                                </small>
                                            </td>

                                            <td>
                                                {customer.accountType || '-'}
                                            </td>

                                            <td className="fw-bold">
                                                {money(customer.balance)}
                                            </td>

                                            <td>
                                                <span className={`admin-status ${
                                                    customer.status === 'ACTIVE'
                                                        ? 'is-active'
                                                        : 'is-inactive'
                                                }`}>
                                                    {customer.status || 'UNKNOWN'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="admin-action-group justify-content-end">

                                                    <button
                                                        title="View details"
                                                        className="admin-icon-btn"
                                                        onClick={() => setSelectedCustomer(customer)}
                                                    >
                                                        <i className="bi bi-eye"></i>
                                                    </button>

                                                    <button
                                                        title="Edit customer"
                                                        className="admin-icon-btn"
                                                        onClick={() => openEdit(customer)}
                                                    >
                                                        <i className="bi bi-pencil-square"></i>
                                                    </button>

                                                    <button
                                                        title={
                                                            customer.status === 'ACTIVE'
                                                                ? 'Deactivate'
                                                                : 'Activate'
                                                        }
                                                        className="admin-icon-btn"
                                                        onClick={() => changeStatus(customer)}
                                                    >
                                                        <i className={`bi ${
                                                            customer.status === 'ACTIVE'
                                                                ? 'bi-person-x'
                                                                : 'bi-person-check'
                                                        }`}></i>
                                                    </button>

                                                    <button
                                                        title="Delete customer"
                                                        className="admin-icon-btn danger"
                                                        onClick={() => deleteCustomer(customer)}
                                                    >
                                                        <i className="bi bi-trash3"></i>
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>
            </div>

            {/* VIEW CUSTOMER MODAL */}
            {selectedCustomer && (

                <div
                    className="admin-modal-backdrop"
                    onClick={() => setSelectedCustomer(null)}
                >

                    <div
                        className="admin-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <div className="admin-modal-heading">

                            <div>
                                <span className="admin-eyebrow">
                                    CUSTOMER DETAILS
                                </span>

                                <h4>{selectedCustomer.fullName}</h4>
                            </div>

                            <button
                                className="admin-close-btn"
                                onClick={() => setSelectedCustomer(null)}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>

                        </div>

                        <div className="row g-3">

                            {[
                                ['Account Number', selectedCustomer.accountNumber],
                                ['Email', selectedCustomer.email],
                                ['Phone', selectedCustomer.phone],
                                ['Date of Birth', selectedCustomer.dob],
                                ['Gender', selectedCustomer.gender],
                                ['Account Type', selectedCustomer.accountType],
                                ['Balance', money(selectedCustomer.balance)],
                                ['Occupation', selectedCustomer.occupation],
                                ['Address', selectedCustomer.address],
                                ['City', selectedCustomer.city],
                                ['State', selectedCustomer.state],
                                ['PIN Code', selectedCustomer.pincode],
                                ['Account Status', selectedCustomer.status],
                                [
                                    'Created At',
                                    selectedCustomer.createdAt
                                        ? new Date(selectedCustomer.createdAt).toLocaleDateString('en-IN')
                                        : '-'
                                ]
                            ].map(([label, value]) => (

                                <div className="col-md-6" key={label}>

                                    <div className="admin-detail-field">
                                        <small>{label}</small>
                                        <strong>{value || '-'}</strong>
                                    </div>

                                </div>

                            ))}

                        </div>

                        <div className="d-flex justify-content-end gap-2 mt-4">

                            <button
                                className="admin-secondary-btn"
                                onClick={() => setSelectedCustomer(null)}
                            >
                                Close
                            </button>

                            <button
                                className="admin-primary-btn"
                                onClick={() => {
                                    const customer = selectedCustomer;
                                    setSelectedCustomer(null);
                                    openEdit(customer);
                                }}
                            >
                                <i className="bi bi-pencil me-2"></i>
                                Edit Customer
                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* EDIT CUSTOMER MODAL */}
            {editingCustomer && (

                <div
                    className="admin-modal-backdrop"
                    onClick={() => !saving && setEditingCustomer(null)}
                >

                    <div
                        className="admin-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <div className="admin-modal-heading">

                            <div>
                                <span className="admin-eyebrow">
                                    CUSTOMER MANAGEMENT
                                </span>

                                <h4>Edit Customer Information</h4>

                                <p>
                                    Account: {editingCustomer.accountNumber}
                                </p>
                            </div>

                            <button
                                className="admin-close-btn"
                                onClick={() => !saving && setEditingCustomer(null)}
                                disabled={saving}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>

                        </div>

                        <form onSubmit={saveCustomer}>

                            <div className="row g-3">

                                {[
                                    ['fullName', 'Full Name'],
                                    ['email', 'Email Address'],
                                    ['phone', 'Mobile Number'],
                                    ['occupation', 'Occupation'],
                                    ['address', 'Address'],
                                    ['city', 'City'],
                                    ['state', 'State'],
                                    ['pincode', 'PIN Code']
                                ].map(([name, label]) => (

                                    <div
                                        className={name === 'address' ? 'col-12' : 'col-md-6'}
                                        key={name}
                                    >

                                        <label className="form-label">
                                            {label}
                                        </label>

                                        <input
                                            className="form-control admin-form-control"
                                            name={name}
                                            type={name === 'email' ? 'email' : 'text'}
                                            value={form[name]}
                                            onChange={handleFormChange}
                                            required={['fullName', 'email', 'phone'].includes(name)}
                                        />

                                    </div>

                                ))}

                            </div>

                            <div className="d-flex justify-content-end gap-2 mt-4">

                                <button
                                    type="button"
                                    className="admin-secondary-btn"
                                    onClick={() => setEditingCustomer(null)}
                                    disabled={saving}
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

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdminCustomers;
