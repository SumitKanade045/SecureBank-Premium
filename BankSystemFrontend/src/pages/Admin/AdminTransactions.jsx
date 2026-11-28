
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8080/admin';

function AdminTransactions() {

    const navigate = useNavigate();

    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // Normalize transaction status
    const normalizeStatus = (status) => {
        return String(status || '').trim().toUpperCase();
    };

    // Normalize transaction type
    const normalizeType = (type) => {

        const value = String(type || '').trim().toUpperCase();

        if (
            value === 'WITHDRAW' ||
            value === 'CASH WITHDRAWAL'
        ) {
            return 'WITHDRAWAL';
        }

        return value;
    };

    // Get transaction date
    const transactionDate = (transaction) => {
        return (
            transaction.transactionDate ||
            transaction.createdAt ||
            transaction.date ||
            ''
        );
    };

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

            loadTransactions();

        } catch (err) {

            localStorage.removeItem('bankUser');
            navigate('/admin/login');

        }

    }, [navigate]);

    // GET: Fetch all transactions
    const loadTransactions = async () => {

        try {

            setLoading(true);
            setError('');

            const response = await axios.get(
                `${API}/viewAllTransactions`
            );

            const data = Array.isArray(response.data)
                ? response.data
                : [];

            // Sort transactions by date, newest first
            const sortedTransactions = [...data].sort((a, b) => {

                const dateA = new Date(transactionDate(a) || 0).getTime();
                const dateB = new Date(transactionDate(b) || 0).getTime();

                return dateB - dateA;

            });

            setTransactions(sortedTransactions);

        } catch (err) {

            console.error('Load transactions error:', err);
            setError('Unable to load transactions. Please check the backend.');

        } finally {

            setLoading(false);

        }
    };

    // Filter transactions
    const filteredTransactions = useMemo(() => {

        return transactions.filter(transaction => {

            const query = search.trim().toLowerCase();

            // Search without Customer ID
            const matchesSearch = [

                transaction.customerName,
                transaction.accountNumber,
                transaction.description,
                transaction.id

            ].some(value =>
                String(value || '').toLowerCase().includes(query)
            );

            // Type filter
            const type = normalizeType(transaction.type);

            const matchesType =
                typeFilter === 'ALL' ||
                type === typeFilter;

            // Status filter
            const status = normalizeStatus(transaction.status);

            const matchesStatus =
                statusFilter === 'ALL' ||
                status === statusFilter;

            // Date filter
            const rawDate = transactionDate(transaction);

            const date = rawDate
                ? String(rawDate).slice(0, 10)
                : '';

            const matchesFrom =
                !fromDate ||
                (date && date >= fromDate);

            const matchesTo =
                !toDate ||
                (date && date <= toDate);

            return (
                matchesSearch &&
                matchesType &&
                matchesStatus &&
                matchesFrom &&
                matchesTo
            );

        });

    }, [
        transactions,
        search,
        typeFilter,
        statusFilter,
        fromDate,
        toDate
    ]);

    // Currency formatting
    const money = (amount) => {

        return Number(amount || 0).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR'
        });

    };

    // Date formatting
    const formatDate = (date) => {

        if (!date) {
            return 'Date unavailable';
        }

        const parsed = new Date(date);

        return isNaN(parsed.getTime())
            ? 'Date unavailable'
            : parsed.toLocaleString('en-IN');

    };

    // Successful transactions
    const successful = transactions.filter(
        t => normalizeStatus(t.status) === 'SUCCESS'
    );

    // Failed transactions
    const failed = transactions.filter(
        t => normalizeStatus(t.status) === 'FAILED'
    );

    // Successful deposits
    const deposits = successful
        .filter(t => normalizeType(t.type) === 'DEPOSIT')
        .reduce(
            (sum, t) => sum + Number(t.amount || 0),
            0
        );

    // Successful withdrawals
    const withdrawals = successful
        .filter(t => normalizeType(t.type) === 'WITHDRAWAL')
        .reduce(
            (sum, t) => sum + Number(t.amount || 0),
            0
        );

    // Export CSV without Customer ID
    const exportCSV = () => {

        if (filteredTransactions.length === 0) {
            alert('There are no transactions to export.');
            return;
        }

        const headers = [
            'Transaction ID',
            'Date',
            'Customer Name',
            'Account Number',
            'Type',
            'Description',
            'Amount',
            'Balance After',
            'Status'
        ];

        const escapeCSV = (value) => {
            return `"${String(value ?? '').replace(/"/g, '""')}"`;
        };

        const rows = filteredTransactions.map(t => [

            t.id,
            formatDate(transactionDate(t)),
            t.customerName,
            t.accountNumber,
            t.type,
            t.description,
            t.amount,
            t.balanceAfter,
            t.status

        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(escapeCSV).join(','))
            .join('\r\n');

        const blob = new Blob(
            ['\uFEFF' + csv],
            { type: 'text/csv;charset=utf-8;' }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');

        link.href = url;
        link.download = 'SecureBank_Transactions.csv';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);

    };

    // Clear all filters
    const clearFilters = () => {

        setSearch('');
        setTypeFilter('ALL');
        setStatusFilter('ALL');
        setFromDate('');
        setToDate('');

    };

    return (

        <div className="admin-page">

            {/* PAGE HEADER */}
            <section className="admin-page-hero">

                <div className="container">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                        <div>

                            <span className="admin-eyebrow">
                                ADMINISTRATION / FINANCE
                            </span>

                            <h1>Transaction Management</h1>

                            <p>
                                Monitor and review all banking transactions.
                            </p>

                        </div>

                        <div className="d-flex gap-2">

                            <Link
                                to="/admin/dashboard"
                                className="admin-secondary-btn"
                            >
                                <i className="bi bi-arrow-left"></i> Dashboard
                            </Link>

                            <button
                                className="admin-secondary-btn"
                                onClick={loadTransactions}
                                disabled={loading}
                            >
                                <i className="bi bi-arrow-clockwise"></i> Refresh
                            </button>

                        </div>

                    </div>

                </div>

            </section>

            <div className="container admin-content">

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {/* STATISTICS */}
                <div className="row g-3 mb-4">

                    <div className="col-md-4">

                        <div className="admin-stat-card">

                            <span>Total Transactions</span>

                            <h3>{transactions.length}</h3>

                            <i className="bi bi-receipt"></i>

                        </div>

                    </div>

                    <div className="col-md-4">

                        <div className="admin-stat-card">

                            <span>Successful Deposits</span>

                            <h3>{money(deposits)}</h3>

                            <i className="bi bi-arrow-down-circle-fill"></i>

                        </div>

                    </div>

                    <div className="col-md-4">

                        <div className="admin-stat-card">

                            <span>Successful Withdrawals</span>

                            <h3>{money(withdrawals)}</h3>

                            <i className="bi bi-arrow-up-circle-fill"></i>

                        </div>

                    </div>

                </div>

                {/* TRANSACTION LEDGER */}
                <div className="admin-panel">

                    <div className="admin-panel-heading">

                        <div>

                            <h4>Transaction Ledger</h4>

                            <p>
                                Search and filter transaction records.
                            </p>

                        </div>

                        <button
                            className="admin-primary-btn"
                            onClick={exportCSV}
                        >
                            <i className="bi bi-download me-2"></i>
                            Export CSV
                        </button>

                    </div>

                    {/* SEARCH AND FILTERS */}
                    <div className="row g-3 mb-3">

                        <div className="col-lg-6">

                            <div className="admin-search-box">

                                <i className="bi bi-search"></i>

                                <input
                                    placeholder="Search customer, account or description..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />

                            </div>

                        </div>

                        <div className="col-md-6 col-lg-3">

                            <select
                                className="form-select admin-select"
                                value={typeFilter}
                                onChange={e => setTypeFilter(e.target.value)}
                            >

                                <option value="ALL">All Types</option>
                                <option value="DEPOSIT">Deposit</option>
                                <option value="WITHDRAWAL">Withdrawal</option>

                            </select>

                        </div>

                        <div className="col-md-6 col-lg-3">

                            <select
                                className="form-select admin-select"
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                            >

                                <option value="ALL">All Statuses</option>
                                <option value="SUCCESS">Success</option>
                                <option value="FAILED">Failed</option>
                                <option value="PENDING">Pending</option>

                            </select>

                        </div>

                        {/* DATE FILTERS */}
                        <div className="col-md-5">

                            <label className="form-label small">
                                From Date
                            </label>

                            <input
                                type="date"
                                className="form-control admin-form-control"
                                value={fromDate}
                                onChange={e => setFromDate(e.target.value)}
                            />

                        </div>

                        <div className="col-md-5">

                            <label className="form-label small">
                                To Date
                            </label>

                            <input
                                type="date"
                                className="form-control admin-form-control"
                                value={toDate}
                                min={fromDate || undefined}
                                onChange={e => setToDate(e.target.value)}
                            />

                        </div>

                        <div className="col-md-2 d-flex align-items-end">

                            <button
                                className="admin-secondary-btn w-100 justify-content-center"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </button>

                        </div>

                    </div>

                    {/* RESULTS COUNT */}
                    <div className="admin-results-line">

                        Showing {filteredTransactions.length} of {transactions.length} transactions

                        {statusFilter === 'FAILED' && (
                            <span className="ms-2">
                                (Total failed transactions: {failed.length})
                            </span>
                        )}

                    </div>

                    {/* TRANSACTION TABLE */}
                    {loading ? (

                        <div className="admin-empty">

                            <div className="spinner-border text-primary"></div>

                            <p>Loading transactions...</p>

                        </div>

                    ) : filteredTransactions.length === 0 ? (

                        <div className="admin-empty">

                            <i className="bi bi-receipt"></i>

                            <h5>No transactions found</h5>

                            <p>
                                Try changing your search or filters.
                            </p>

                        </div>

                    ) : (

                        <div className="table-responsive">

                            <table className="table admin-table align-middle">

                                <thead>

                                    <tr>
                                        <th>Transaction</th>
                                        <th>Customer</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Details</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredTransactions.map(t => {

                                        const status = normalizeStatus(t.status);
                                        const type = normalizeType(t.type);

                                        return (

                                            <tr key={t.id}>

                                                <td>

                                                    <strong>#{t.id}</strong>

                                                    <small>
                                                        {t.accountNumber || '-'}
                                                    </small>

                                                </td>

                                                {/* Customer name only */}
                                                <td>

                                                    <strong>
                                                        {t.customerName || 'Unknown'}
                                                    </strong>

                                                </td>

                                                <td>

                                                    <span className={`admin-status ${
                                                        type === 'DEPOSIT'
                                                            ? 'is-active'
                                                            : 'is-pending'
                                                    }`}>
                                                        {type || 'UNKNOWN'}
                                                    </span>

                                                </td>

                                                <td className="fw-bold">
                                                    {money(t.amount)}
                                                </td>

                                                <td>
                                                    {formatDate(transactionDate(t))}
                                                </td>

                                                <td>

                                                    <span className={`admin-status ${
                                                        status === 'SUCCESS'
                                                            ? 'is-active'
                                                            : status === 'PENDING'
                                                                ? 'is-pending'
                                                                : 'is-inactive'
                                                    }`}>
                                                        {status || 'UNKNOWN'}
                                                    </span>

                                                </td>

                                                <td>

                                                    <button
                                                        className="admin-icon-btn"
                                                        title="View transaction"
                                                        onClick={() => setSelectedTransaction(t)}
                                                    >
                                                        <i className="bi bi-eye"></i>
                                                    </button>

                                                </td>

                                            </tr>

                                        );

                                    })}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

            {/* TRANSACTION DETAILS MODAL */}
            {selectedTransaction && (

                <div
                    className="admin-modal-backdrop"
                    onClick={() => setSelectedTransaction(null)}
                >

                    <div
                        className="admin-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <div className="admin-modal-heading">

                            <div>

                                <span className="admin-eyebrow">
                                    TRANSACTION DETAILS
                                </span>

                                <h4>
                                    Transaction #{selectedTransaction.id}
                                </h4>

                            </div>

                            <button
                                className="admin-close-btn"
                                onClick={() => setSelectedTransaction(null)}
                            >
                                <i className="bi bi-x-lg"></i>
                            </button>

                        </div>

                        <div className="row g-3">

                            {[
                                ['Customer Name', selectedTransaction.customerName],
                                ['Account Number', selectedTransaction.accountNumber],
                                ['Transaction Type', selectedTransaction.type],
                                ['Amount', money(selectedTransaction.amount)],
                                ['Balance After', money(selectedTransaction.balanceAfter)],
                                ['Description', selectedTransaction.description],
                                ['Status', selectedTransaction.status],
                                [
                                    'Transaction Date',
                                    formatDate(transactionDate(selectedTransaction))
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

                        <div className="text-end mt-4">

                            <button
                                className="admin-primary-btn"
                                onClick={() => setSelectedTransaction(null)}
                            >
                                Close Details
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

}

export default AdminTransactions;
