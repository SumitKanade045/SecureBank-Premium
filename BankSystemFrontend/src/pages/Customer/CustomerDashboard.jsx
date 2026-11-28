
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/customer';

function CustomerDashboard() {

    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Load dashboard details
    const loadDashboard = async () => {

        try {

            setLoading(true);
            setError('');

            const savedUser = localStorage.getItem('bankUser');

            if (!savedUser) {
                navigate('/login');
                return;
            }

            const user = JSON.parse(savedUser);

            if (!user.id) {
                navigate('/login');
                return;
            }

            // Get customer details
            const customerResponse = await axios.get(
                `${API_URL}/getCustomerBy/${user.id}`
            );

            const customerData = customerResponse.data;

            if (!customerData) {
                setError('Customer account not found.');
                return;
            }

            setCustomer(customerData);

            // Get transactions using actual account number
            const transactionResponse = await axios.get(
                `${API_URL}/viewTran/${customerData.accountNumber}`
            );

            // Check whether response is an array
            const transactionList = Array.isArray(transactionResponse.data)
                ? transactionResponse.data
                : [];

            // Sort latest transactions first
            const sortedTransactions = [...transactionList].sort(
                (a, b) => {

                    const dateA = new Date(
                        a.transactionDate || 0
                    );

                    const dateB = new Date(
                        b.transactionDate || 0
                    );

                    return dateB - dateA;
                }
            );

            setTransactions(sortedTransactions);

        } catch (err) {

            console.error('Dashboard Error:', err);

            if (err.response) {
                console.log('Backend response:', err.response.data);
            }

            setError('Unable to load dashboard information.');

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    // Format currency
    const formatAmount = (amount) => {

        return Math.abs(Number(amount || 0)).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // Get transaction type
    const getTransactionType = (transaction) => {

        return (transaction.type || '').trim().toUpperCase();
    };

    // Get transaction type display
    const getTransactionTypeLabel = (transaction) => {

        const type = getTransactionType(transaction);

        if (type === 'DEPOSIT') {
            return 'DEPOSIT';
        }

        if (type === 'WITHDRAWAL') {
            return 'WITHDRAWAL';
        }

        return 'TYPE NOT SET';
    };

    // Get transaction type color
    const getTransactionTypeClass = (transaction) => {

        const type = getTransactionType(transaction);

        if (type === 'DEPOSIT') {
            return 'text-success fw-semibold';
        }

        if (type === 'WITHDRAWAL') {
            return 'text-danger fw-semibold';
        }

        return 'text-secondary fw-semibold';
    };

    // Get transaction amount sign
    const getTransactionSign = (transaction) => {

        const type = getTransactionType(transaction);

        if (type === 'DEPOSIT') {
            return '+';
        }

        if (type === 'WITHDRAWAL') {
            return '-';
        }

        return '';
    };

    // Get transaction amount color
    const getAmountClass = (transaction) => {

        const type = getTransactionType(transaction);

        if (type === 'DEPOSIT') {
            return 'text-success fw-bold';
        }

        if (type === 'WITHDRAWAL') {
            return 'text-danger fw-bold';
        }

        return 'fw-bold';
    };

    // Format transaction date
    const formatDate = (transaction) => {

        const dateValue = transaction.transactionDate;

        if (!dateValue) {
            return '-';
        }

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return '-';
        }

        return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    // Format account opening date
    const formatOpeningDate = (dateValue) => {

        if (!dateValue) {
            return 'N/A';
        }

        const date = new Date(dateValue);

        if (isNaN(date.getTime())) {
            return 'N/A';
        }

        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // Loading screen
    if (loading) {

        return (
            <div className="container text-center py-5">

                <div className="spinner-border text-primary"></div>

                <h5 className="mt-3">
                    Loading your dashboard...
                </h5>

            </div>
        );
    }

    // Error screen
    if (error) {

        return (
            <div className="container py-5">

                <div className="alert alert-danger">
                    {error}
                </div>

                <button
                    className="btn btn-primary"
                    onClick={loadDashboard}
                >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Try Again
                </button>

            </div>
        );
    }

    if (!customer) {
        return null;
    }

    return (

        <div className="dashboard-page">

            {/* Dashboard Welcome Section */}
            <section className="inner-hero">

                <div className="container">

                    <div className="row align-items-center">

                        <div className="col-md-8">

                            <span className="hero-tag">
                                <i className="bi bi-shield-check me-2"></i>
                                SECUREBANK CUSTOMER PORTAL
                            </span>

                            <h1>
                                Welcome, {customer.fullName}
                            </h1>

                            <p>
                                Manage your account, monitor your balance
                                and track your transactions.
                            </p>

                        </div>

                        <div className="col-md-4 text-md-end">

                            <button
                                className="btn btn-outline-light"
                                onClick={loadDashboard}
                            >
                                <i className="bi bi-arrow-clockwise me-2"></i>
                                Refresh Dashboard
                            </button>

                        </div>

                    </div>

                </div>

            </section>

            <div className="container py-5">

                {/* Account Summary Cards */}
                <div className="row g-4 mb-5">

                    {/* Balance */}
                    <div className="col-md-4">

                        <div className="balance-card h-100">

                            <div className="d-flex justify-content-between align-items-center">

                                <span>Available Balance</span>

                                <i className="bi bi-wallet2 fs-3"></i>

                            </div>

                            <h2 className="mt-4">
                                ₹{formatAmount(customer.balance)}
                            </h2>

                            <p className="mb-0">
                                Your current account balance
                            </p>

                        </div>

                    </div>

                    {/* Transactions Count */}
                    <div className="col-md-4">

                        <div className="money-side-card h-100">

                            <div className="d-flex justify-content-between">

                                <span>Total Transactions</span>

                                <i className="bi bi-arrow-left-right fs-3"></i>

                            </div>

                            <h2 className="mt-4">
                                {transactions.length}
                            </h2>

                            <p className="mb-0">
                                Transactions in your account
                            </p>

                        </div>

                    </div>

                    {/* Account Status */}
                    <div className="col-md-4">

                        <div className="money-side-card h-100">

                            <div className="d-flex justify-content-between">

                                <span>Account Status</span>

                                <i className="bi bi-shield-check fs-3"></i>

                            </div>

                            <h2 className="mt-4">
                                {customer.status || 'ACTIVE'}
                            </h2>

                            <p className="mb-0">
                                Your account status
                            </p>

                        </div>

                    </div>

                </div>

                {/* Quick Actions */}
                <div className="mb-5">

                    <h3 className="fw-bold mb-4">

                        <i className="bi bi-lightning-charge me-2"></i>

                        Quick Actions

                    </h3>

                    <div className="row g-3">

                        <div className="col-md-3 col-6">

                            <Link
                                to="/customer/deposit"
                                className="btn btn-primary w-100 py-3"
                            >
                                <i className="bi bi-plus-circle me-2"></i>
                                Deposit
                            </Link>

                        </div>

                        <div className="col-md-3 col-6">

                            <Link
                                to="/customer/withdraw"
                                className="btn btn-outline-primary w-100 py-3"
                            >
                                <i className="bi bi-dash-circle me-2"></i>
                                Withdraw
                            </Link>

                        </div>

                        <div className="col-md-3 col-6">

                            <Link
                                to="/customer/transactions"
                                className="btn btn-outline-primary w-100 py-3"
                            >
                                <i className="bi bi-clock-history me-2"></i>
                                Transactions
                            </Link>

                        </div>

                        <div className="col-md-3 col-6">

                            <Link
                                to="/customer/profile"
                                className="btn btn-outline-primary w-100 py-3"
                            >
                                <i className="bi bi-person-circle me-2"></i>
                                My Profile
                            </Link>

                        </div>

                    </div>

                </div>

                {/* Recent Transactions */}
                <div className="money-form-card mb-5">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                        <h4 className="fw-bold mb-0">

                            <i className="bi bi-receipt me-2"></i>

                            Recent Transactions

                        </h4>

                        <Link
                            to="/customer/transactions"
                            className="text-decoration-none fw-semibold"
                        >
                            View All

                            <i className="bi bi-arrow-right ms-2"></i>

                        </Link>

                    </div>

                    {transactions.length === 0 ? (

                        <div className="text-center py-4">

                            <i className="bi bi-receipt display-4 text-muted"></i>

                            <h5 className="mt-3">
                                No Transactions Yet
                            </h5>

                            <p className="text-muted">
                                Your deposit and withdrawal history
                                will appear here.
                            </p>

                            <Link
                                to="/customer/deposit"
                                className="btn btn-primary"
                            >
                                Make a Deposit
                            </Link>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>

                                    <tr>
                                        <th>TRANSACTION</th>
                                        <th>DATE</th>
                                        <th>TYPE</th>
                                        <th>AMOUNT</th>
                                        <th>STATUS</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {transactions.slice(0, 5).map(
                                        (transaction) => (

                                            <tr key={transaction.id}>

                                                {/* Description */}
                                                <td>
                                                    {transaction.description ||
                                                        'Bank Transaction'}
                                                </td>

                                                {/* Date */}
                                                <td>
                                                    {formatDate(transaction)}
                                                </td>

                                                {/* Type */}
                                                <td>

                                                    <span className={
                                                        getTransactionTypeClass(transaction)
                                                    }>
                                                        {getTransactionTypeLabel(transaction)}
                                                    </span>

                                                </td>

                                                {/* Amount */}
                                                <td>

                                                    <span className={
                                                        getAmountClass(transaction)
                                                    }>

                                                        {getTransactionSign(transaction)}

                                                        ₹{formatAmount(transaction.amount)}

                                                    </span>

                                                </td>

                                                {/* Status */}
                                                <td>

                                                    <span className={
                                                        transaction.status === 'SUCCESS'
                                                            ? 'badge rounded-pill bg-success-subtle text-success px-3 py-2'
                                                            : 'badge rounded-pill bg-danger-subtle text-danger px-3 py-2'
                                                    }>
                                                        {transaction.status || 'UNKNOWN'}
                                                    </span>

                                                </td>

                                            </tr>

                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

                {/* Account Information */}
                <div className="money-form-card">

                    <h4 className="fw-bold mb-4">

                        <i className="bi bi-person-vcard me-2"></i>

                        Account Information

                    </h4>

                    <div className="row g-4">

                        <div className="col-md-6">

                            <label className="text-muted">
                                Customer Name
                            </label>

                            <h6 className="mt-2">
                                {customer.fullName || 'N/A'}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                Email Address
                            </label>

                            <h6 className="mt-2">
                                {customer.email || 'N/A'}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                Mobile Number
                            </label>

                            <h6 className="mt-2">
                                {customer.phone || 'N/A'}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                Account Type
                            </label>

                            <h6 className="mt-2">
                                {customer.accountType || 'N/A'}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                Account Number
                            </label>

                            <h6 className="mt-2">
                                {customer.accountNumber || 'N/A'}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                Account Opening Date
                            </label>

                            <h6 className="mt-2">
                                {formatOpeningDate(customer.createdAt)}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                Address
                            </label>

                            <h6 className="mt-2">
                                {customer.address || 'N/A'}
                            </h6>

                        </div>

                        <div className="col-md-6">

                            <label className="text-muted">
                                City
                            </label>

                            <h6 className="mt-2">
                                {customer.city || 'N/A'}
                            </h6>

                        </div>

                    </div>

                    <div className="mt-4">

                        <Link
                            to="/customer/profile"
                            className="btn btn-outline-primary"
                        >
                            <i className="bi bi-pencil-square me-2"></i>
                            View Profile
                        </Link>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default CustomerDashboard;
