
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/admin';

function AdminDashboard() {

    const navigate = useNavigate();

    const [admin, setAdmin] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {

        const savedUser = localStorage.getItem('bankUser');

        if (!savedUser) {
            navigate('/admin/login');
            return;
        }

        try {

            const loggedInUser = JSON.parse(savedUser);

            if (loggedInUser.role?.toUpperCase() !== 'ADMIN') {
                navigate('/login');
                return;
            }

            setAdmin(loggedInUser);
            loadDashboardData();

        } catch (err) {

            localStorage.removeItem('bankUser');
            navigate('/admin/login');

        }

    }, [navigate]);

    // Load all dashboard information
    const loadDashboardData = async () => {

        try {

            setLoading(true);
            setError('');

            const [
                customerResponse,
                transactionResponse,
                requestResponse
            ] = await Promise.all([

                axios.get(`${API_URL}/viewAllCustomers`),
                axios.get(`${API_URL}/viewAllTransactions`),
                axios.get(`${API_URL}/viewAllProfileRequest`)

            ]);

            setCustomers(customerResponse.data);
            setTransactions(transactionResponse.data);
            setRequests(requestResponse.data);

        } catch (err) {

            console.error('Dashboard loading error:', err);

            setError(
                'Unable to load dashboard data. Please check whether JSON Server is running.'
            );

        } finally {

            setLoading(false);

        }

    };

    // Customer statistics
    const activeCustomers = customers.filter(
        customer => customer.status?.toUpperCase() === 'ACTIVE'
    );

    const inactiveCustomers = customers.filter(
        customer => customer.status?.toUpperCase() === 'INACTIVE'
    );

    // Profile requests
    const pendingRequests = requests.filter(
        request => request.status?.toUpperCase() === 'PENDING'
    );

    // Successful transactions
    const successfulTransactions = transactions.filter(
        transaction => transaction.status?.toUpperCase() === 'SUCCESS'
    );

    // Total deposits
    const totalDeposits = successfulTransactions
        .filter(transaction => transaction.type?.toUpperCase() === 'DEPOSIT')
        .reduce(
            (total, transaction) => total + Number(transaction.amount || 0),
            0
        );

    // Total withdrawals
    const totalWithdrawals = successfulTransactions
        .filter(transaction =>
            ['WITHDRAWAL', 'WITHDRAW'].includes(
                transaction.type?.toUpperCase()
            )
        )
        .reduce(
            (total, transaction) => total + Number(transaction.amount || 0),
            0
        );

    // Combined customer balances
    const totalCustomerBalance = customers.reduce(
        (total, customer) => total + Number(customer.balance || 0),
        0
    );

    // Recent transactions
    const recentTransactions = [...transactions]
        .sort((a, b) => {

            const dateA = new Date(
                a.transactionDate || a.createdAt || a.date || 0
            );

            const dateB = new Date(
                b.transactionDate || b.createdAt || b.date || 0
            );

            return dateB - dateA;

        })
        .slice(0, 6);

    // Currency formatting
    const formatCurrency = (amount) => {

        return Number(amount || 0).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2
        });

    };

    // Date formatting
    const formatDate = (dateValue) => {

        if (!dateValue) return 'Date unavailable';

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return 'Date unavailable';
        }

        return date.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

    };

    // Transaction type
    const getTransactionType = (type) => {

        const normalizedType = type?.toUpperCase();

        if (normalizedType === 'DEPOSIT') {
            return 'Deposit';
        }

        if (
            normalizedType === 'WITHDRAWAL' ||
            normalizedType === 'WITHDRAW'
        ) {
            return 'Withdrawal';
        }

        return type || 'Transaction';

    };

    // Transaction icon
    const getTransactionIcon = (type) => {

        const normalizedType = type?.toUpperCase();

        if (normalizedType === 'DEPOSIT') {
            return 'bi-arrow-down-left';
        }

        if (
            normalizedType === 'WITHDRAWAL' ||
            normalizedType === 'WITHDRAW'
        ) {
            return 'bi-arrow-up-right';
        }

        return 'bi-arrow-left-right';

    };

    // Loading screen
    if (loading) {

        return (

            <div className="admin-dashboard-loading">

                <div className="spinner-border text-primary"></div>

                <p className="mt-3">
                    Preparing your dashboard...
                </p>

            </div>

        );

    }

    return (

        <div className="admin-dashboard-premium">

            {/* WELCOME HERO SECTION */}

            <section className="admin-dashboard-hero">

                <div className="container-fluid">

                    <div className="admin-dashboard-hero-content">

                        <div>

                            <span className="admin-dashboard-eyebrow">
                                <i className="bi bi-shield-check me-2"></i>
                                SECUREBANK ADMINISTRATION
                            </span>

                            <h1>
                                Welcome back,{' '}
                                <span>
                                    {admin?.fullName || 'Administrator'}
                                </span>
                            </h1>

                            <p>
                                Manage customers, monitor transactions and
                                keep your banking operations running smoothly.
                            </p>

                            <div className="admin-dashboard-date">

                                <i className="bi bi-calendar3 me-2"></i>

                                {new Date().toLocaleDateString('en-IN', {
                                    weekday: 'long',
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric'
                                })}

                            </div>

                        </div>

                        <div className="admin-hero-actions">

                            <Link
                                to="/admin/profile"
                                className="admin-hero-profile"
                            >
                                <i className="bi bi-person-circle"></i>
                                My Profile
                            </Link>

                            <button
                                className="admin-hero-refresh"
                                onClick={loadDashboardData}
                                type="button"
                            >
                                <i className="bi bi-arrow-clockwise me-2"></i>
                                Refresh
                            </button>

                        </div>

                        <div className="admin-hero-decoration">
                            <i className="bi bi-bank2"></i>
                        </div>

                    </div>

                </div>

            </section>

            <main className="container-fluid admin-dashboard-content">

                {/* ERROR MESSAGE */}

                {error && (

                    <div className="alert alert-danger">

                        <i className="bi bi-exclamation-triangle me-2"></i>

                        {error}

                        <button
                            className="btn btn-sm btn-outline-danger ms-3"
                            onClick={loadDashboardData}
                        >
                            Retry
                        </button>

                    </div>

                )}

                {/* OVERVIEW HEADING */}

                <div className="admin-section-heading">

                    <div>

                        <span>OVERVIEW</span>

                        <h2>Banking Overview</h2>

                        <p>
                            Here is what's happening in your bank today.
                        </p>

                    </div>

                    <div className="admin-live-indicator">
                        <span></span>
                        Dashboard Overview
                    </div>

                </div>

                {/* STATISTICS CARDS */}

                <div className="row g-4 admin-dashboard-stats">

                    {/* TOTAL CUSTOMERS */}

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="admin-overview-card customers-card">

                            <div className="admin-overview-top">

                                <div className="admin-overview-icon">
                                    <i className="bi bi-people-fill"></i>
                                </div>

                                <span className="admin-overview-label">
                                    CUSTOMERS
                                </span>

                            </div>

                            <h3>{customers.length}</h3>

                            <p>Total registered customers</p>

                            <div className="admin-overview-footer">
                                <span>{activeCustomers.length} Active</span>
                                <span>{inactiveCustomers.length} Inactive</span>
                            </div>

                        </div>

                    </div>

                    {/* TOTAL TRANSACTIONS */}

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="admin-overview-card transactions-card">

                            <div className="admin-overview-top">

                                <div className="admin-overview-icon">
                                    <i className="bi bi-arrow-left-right"></i>
                                </div>

                                <span className="admin-overview-label">
                                    TRANSACTIONS
                                </span>

                            </div>

                            <h3>{transactions.length}</h3>

                            <p>Total recorded transactions</p>

                            <div className="admin-overview-footer">

                                <span>
                                    {successfulTransactions.length} Successful
                                </span>

                                <span>
                                    {transactions.length -
                                        successfulTransactions.length} Other
                                </span>

                            </div>

                        </div>

                    </div>

                    {/* PENDING REQUESTS */}

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="admin-overview-card requests-card">

                            <div className="admin-overview-top">

                                <div className="admin-overview-icon">
                                    <i className="bi bi-person-lines-fill"></i>
                                </div>

                                <span className="admin-overview-label">
                                    PROFILE REQUESTS
                                </span>

                            </div>

                            <h3>{pendingRequests.length}</h3>

                            <p>Requests waiting for review</p>

                            <div className="admin-overview-footer">

                                <span>Needs attention</span>

                                <Link to="/admin/profile-requests">
                                    Review <i className="bi bi-arrow-right"></i>
                                </Link>

                            </div>

                        </div>

                    </div>

                    {/* TOTAL DEPOSITS */}

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="admin-overview-card balance-card-admin">

                            <div className="admin-overview-top">

                                <div className="admin-overview-icon">
                                    <i className="bi bi-wallet2"></i>
                                </div>

                                <span className="admin-overview-label">
                                    TOTAL DEPOSITS
                                </span>

                            </div>

                            <h3>{formatCurrency(totalDeposits)}</h3>

                            <p>Successful deposit amount</p>

                            <div className="admin-overview-footer">

                                <span>Withdrawals</span>

                                <strong>
                                    {formatCurrency(totalWithdrawals)}
                                </strong>

                            </div>

                        </div>

                    </div>

                </div>

                {/* CUSTOMER BALANCE SUMMARY */}

                <div className="admin-total-balance-banner">

                    <div className="admin-total-balance-icon">
                        <i className="bi bi-bank"></i>
                    </div>

                    <div>

                        <span>
                            COMBINED CUSTOMER ACCOUNT BALANCES
                        </span>

                        <h3>{formatCurrency(totalCustomerBalance)}</h3>

                        <p>
                            Sum of the balances currently recorded in customer accounts.
                        </p>

                    </div>

                </div>

                {/* MANAGEMENT SECTION */}

                <div className="admin-section-heading admin-management-heading">

                    <div>

                        <span>MANAGEMENT</span>

                        <h2>Manage Your Bank</h2>

                        <p>
                            Quick access to all administration functions.
                        </p>

                    </div>

                </div>

                <div className="row g-4">

                    {/* CUSTOMER MANAGEMENT */}

                    <div className="col-12 col-md-6 col-xl-3">

                        <Link
                            to="/admin/customers"
                            className="admin-management-card"
                        >

                            <div className="admin-management-icon icon-blue">
                                <i className="bi bi-people"></i>
                            </div>

                            <h4>Customer Management</h4>

                            <p>
                                View, search, edit, activate or deactivate
                                customer accounts.
                            </p>

                            <div className="admin-management-link">
                                Manage Customers
                                <i className="bi bi-arrow-up-right"></i>
                            </div>

                        </Link>

                    </div>

                    {/* PROFILE CHANGE REQUESTS */}

                    <div className="col-12 col-md-6 col-xl-3">

                        <Link
                            to="/admin/profile-requests"
                            className="admin-management-card"
                        >

                            <div className="admin-management-icon icon-purple">
                                <i className="bi bi-person-check"></i>
                            </div>

                            <h4>Profile Change Requests</h4>

                            <p>
                                Review customer information changes and
                                approve or reject requests.
                            </p>

                            <div className="admin-management-link">
                                Review Requests
                                <i className="bi bi-arrow-up-right"></i>
                            </div>

                            {pendingRequests.length > 0 && (

                                <span className="admin-management-badge">
                                    {pendingRequests.length} Pending
                                </span>

                            )}

                        </Link>

                    </div>

                    {/* TRANSACTION MANAGEMENT */}

                    <div className="col-12 col-md-6 col-xl-3">

                        <Link
                            to="/admin/transactions"
                            className="admin-management-card"
                        >

                            <div className="admin-management-icon icon-green">
                                <i className="bi bi-receipt"></i>
                            </div>

                            <h4>Transaction Management</h4>

                            <p>
                                Monitor deposits, withdrawals and customer
                                transaction records.
                            </p>

                            <div className="admin-management-link">
                                View Transactions
                                <i className="bi bi-arrow-up-right"></i>
                            </div>

                        </Link>

                    </div>

                    {/* ADMIN PROFILE */}

                    <div className="col-12 col-md-6 col-xl-3">

                        <Link
                            to="/admin/profile"
                            className="admin-management-card"
                        >

                            <div className="admin-management-icon icon-orange">
                                <i className="bi bi-person-circle"></i>
                            </div>

                            <h4>Admin Profile</h4>

                            <p>
                                Update your personal details and manage
                                your account password.
                            </p>

                            <div className="admin-management-link">
                                View Profile
                                <i className="bi bi-arrow-up-right"></i>
                            </div>

                        </Link>

                    </div>

                    {/* CONTACT MESSAGES - NEW OPTION */}

                    <div className="col-12 col-md-6 col-xl-3">

                        <Link
                            to="/admin/messages"
                            className="admin-management-card"
                        >

                            <div className="admin-management-icon icon-purple">
                                <i className="bi bi-envelope-paper"></i>
                            </div>

                            <h4>Contact Messages</h4>

                            <p>
                                View customer enquiries, read messages and
                                manage customer communication.
                            </p>

                            <div className="admin-management-link">
                                View Messages
                                <i className="bi bi-arrow-up-right"></i>
                            </div>

                        </Link>

                    </div>

                    {/* BANKING ANALYTICS */}

                    <div className="col-12 col-md-6 col-xl-3">

                        <Link
                            to="/admin/analytics"
                            className="admin-management-card"
                        >

                            <div className="admin-management-icon icon-blue">
                                <i className="bi bi-bar-chart-line-fill"></i>
                            </div>

                            <h4>Banking Analytics</h4>

                            <p>
                                Monitor financial performance, transaction
                                trends and customer growth.
                            </p>

                            <div className="admin-management-link">
                                View Analytics
                                <i className="bi bi-arrow-up-right"></i>
                            </div>

                            <span className="admin-management-badge">
                                Insights
                            </span>

                        </Link>

                    </div>

                </div>

                {/* RECENT TRANSACTIONS */}

                <section className="admin-recent-section">

                    <div className="admin-section-heading">

                        <div>

                            <span>ACTIVITY</span>

                            <h2>Recent Transactions</h2>

                            <p>
                                Latest banking activities recorded in the system.
                            </p>

                        </div>

                        <Link
                            to="/admin/transactions"
                            className="admin-view-all"
                        >
                            View All
                            <i className="bi bi-arrow-right ms-1"></i>
                        </Link>

                    </div>

                    <div className="admin-recent-table-wrapper">

                        <div className="table-responsive">

                            <table className="table admin-recent-table align-middle">

                                <thead>
                                    <tr>
                                        <th>TRANSACTION</th>
                                        <th>CUSTOMER</th>
                                        <th>ACCOUNT NUMBER</th>
                                        <th>DATE</th>
                                        <th>AMOUNT</th>
                                        <th>STATUS</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {recentTransactions.length > 0 ? (

                                        recentTransactions.map(transaction => (

                                            <tr key={transaction.id}>

                                                <td>

                                                    <div className="admin-recent-type">

                                                        <span className={
                                                            transaction.type?.toUpperCase() === 'DEPOSIT'
                                                                ? 'recent-icon-deposit'
                                                                : 'recent-icon-withdraw'
                                                        }>

                                                            <i className={`bi ${getTransactionIcon(transaction.type)}`}></i>

                                                        </span>

                                                        <div>

                                                            <strong>
                                                                {getTransactionType(transaction.type)}
                                                            </strong>

                                                            <small>
                                                                #{transaction.id}
                                                            </small>

                                                        </div>

                                                    </div>

                                                </td>

                                                <td>
                                                    {transaction.customerName || 'Customer'}
                                                </td>

                                                <td>
                                                    {transaction.accountNumber || '-'}
                                                </td>

                                                <td>

                                                    {formatDate(
                                                        transaction.transactionDate ||
                                                        transaction.createdAt ||
                                                        transaction.date
                                                    )}

                                                </td>

                                                <td className="admin-recent-amount">
                                                    {formatCurrency(transaction.amount)}
                                                </td>

                                                <td>

                                                    <span className={`admin-transaction-status ${
                                                        transaction.status?.toUpperCase() === 'SUCCESS'
                                                            ? 'status-success'
                                                            : 'status-other'
                                                    }`}>

                                                        {transaction.status || 'UNKNOWN'}

                                                    </span>

                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>

                                            <td colSpan="6" className="text-center py-5">

                                                <i className="bi bi-inbox fs-2 d-block mb-2"></i>

                                                No transactions available yet.

                                            </td>

                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </section>

                {/* DASHBOARD FOOTER */}

                <div className="admin-dashboard-footer">

                    <i className="bi bi-shield-lock me-2"></i>

                    SecureBank Administration Panel

                    <span>
                        Manage your banking operations responsibly.
                    </span>

                </div>

            </main>

        </div>

    );

}

export default AdminDashboard;
