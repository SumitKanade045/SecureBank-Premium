
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line
} from 'recharts';

const API_URL = 'http://localhost:8080/admin';

const COLORS = ['#2764ed', '#16b98a', '#f0a33a', '#e65b65', '#8157f5'];

function AdminAnalytics() {

    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [requests, setRequests] = useState([]);

    const [period, setPeriod] = useState('6months');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Check admin login and load analytics
    useEffect(() => {

        const savedUser = localStorage.getItem('bankUser');

        if (!savedUser) {
            navigate('/admin/login');
            return;
        }

        try {

            const user = JSON.parse(savedUser);

            if (user.role?.toUpperCase() !== 'ADMIN') {
                navigate('/login');
                return;
            }

            loadAnalytics();

        } catch (err) {

            localStorage.removeItem('bankUser');
            navigate('/admin/login');

        }

    }, [navigate]);

    // Load data from Spring Boot backend
    const loadAnalytics = async () => {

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

            setCustomers(
                Array.isArray(customerResponse.data)
                    ? customerResponse.data
                    : []
            );

            setTransactions(
                Array.isArray(transactionResponse.data)
                    ? transactionResponse.data
                    : []
            );

            setRequests(
                Array.isArray(requestResponse.data)
                    ? requestResponse.data
                    : []
            );

        } catch (err) {

            console.error('Analytics loading error:', err);

            setError(
                'Unable to load analytics. Please check whether the Spring Boot backend is running on port 8080.'
            );

        } finally {

            setLoading(false);

        }

    };

    // Convert transaction date into JavaScript date
    const getDate = (transaction) => {

        const value =
            transaction.transactionDate ||
            transaction.createdAt ||
            transaction.date;

        if (!value) {
            return null;
        }

        const date = new Date(value);

        return Number.isNaN(date.getTime()) ? null : date;

    };

    // Get normalized transaction type
    const getType = (transaction) => {

        const type = String(transaction.type || '')
            .trim()
            .toUpperCase();

        if (type === 'DEPOSIT') {
            return 'DEPOSIT';
        }

        if (
            type === 'WITHDRAW' ||
            type === 'WITHDRAWAL' ||
            type === 'CASH WITHDRAWAL'
        ) {
            return 'WITHDRAWAL';
        }

        return 'OTHER';

    };

    // Get normalized transaction status
    // Treat FAIL and FAILED as the same transaction status.
    const getStatus = (transaction) => {

        const status = String(transaction.status || '')
            .trim()
            .toUpperCase();

        if (status === 'FAIL' || status === 'FAILED') {
            return 'FAILED';
        }

        return status || 'UNKNOWN';

    };

    // Format currency
    const formatCurrency = (amount) => {

        return Number(amount || 0).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2
        });

    };

    // Format compact currency
    const formatCompactCurrency = (amount) => {

        const value = Number(amount || 0);

        if (value >= 10000000) {
            return `₹${(value / 10000000).toFixed(1)}Cr`;
        }

        if (value >= 100000) {
            return `₹${(value / 100000).toFixed(1)}L`;
        }

        if (value >= 1000) {
            return `₹${(value / 1000).toFixed(1)}K`;
        }

        return `₹${value.toFixed(0)}`;

    };

    // Filter transactions according to selected period
    const filteredTransactions = useMemo(() => {

        const now = new Date();

        let startDate = null;

        if (period === '30days') {

            startDate = new Date();
            startDate.setDate(now.getDate() - 30);

        } else if (period === '90days') {

            startDate = new Date();
            startDate.setDate(now.getDate() - 90);

        } else if (period === '6months') {

            startDate = new Date();
            startDate.setMonth(now.getMonth() - 6);

        } else if (period === '1year') {

            startDate = new Date();
            startDate.setFullYear(now.getFullYear() - 1);

        }

        return transactions.filter(transaction => {

            const date = getDate(transaction);

            if (!date) {
                return false;
            }

            if (startDate && date < startDate) {
                return false;
            }

            return date <= now;

        });

    }, [transactions, period]);

    // Financial calculations
    const financialStats = useMemo(() => {

        const successful = filteredTransactions.filter(
            transaction => getStatus(transaction) === 'SUCCESS'
        );

        const deposits = successful
            .filter(transaction => getType(transaction) === 'DEPOSIT')
            .reduce(
                (total, transaction) =>
                    total + Number(transaction.amount || 0),
                0
            );

        const withdrawals = successful
            .filter(transaction => getType(transaction) === 'WITHDRAWAL')
            .reduce(
                (total, transaction) =>
                    total + Number(transaction.amount || 0),
                0
            );

        const totalVolume = deposits + withdrawals;

        return {

            deposits,
            withdrawals,
            totalVolume,

            count: filteredTransactions.length,

            successful: successful.length,

            other: filteredTransactions.length - successful.length

        };

    }, [filteredTransactions]);

    // Customer calculations
    const customerStats = useMemo(() => {

        const active = customers.filter(
            customer =>
                String(customer.status || '').toUpperCase() === 'ACTIVE'
        );

        const inactive = customers.filter(
            customer =>
                String(customer.status || '').toUpperCase() === 'INACTIVE'
        );

        const totalBalance = customers.reduce(
            (total, customer) =>
                total + Number(customer.balance || 0),
            0
        );

        return {

            total: customers.length,

            active: active.length,

            inactive: inactive.length,

            other: customers.length - active.length - inactive.length,

            totalBalance

        };

    }, [customers]);

    // Account status pie chart
    const accountStatusData = [

        {
            name: 'Active',
            value: customerStats.active
        },

        {
            name: 'Inactive',
            value: customerStats.inactive
        }

    ].filter(item => item.value > 0);

    if (customerStats.other > 0) {

        accountStatusData.push({

            name: 'Other',

            value: customerStats.other

        });

    }

    // Transaction status pie chart
    const transactionStatusData = useMemo(() => {

        const statusCounts = {};

        filteredTransactions.forEach(transaction => {

            const status = getStatus(transaction);

            statusCounts[status] =
                (statusCounts[status] || 0) + 1;

        });

        return Object.keys(statusCounts).map(status => ({

            name: status,

            value: statusCounts[status]

        }));

    }, [filteredTransactions]);

    // Monthly deposit and withdrawal chart
    const monthlyData = useMemo(() => {

        const months = [];

        const now = new Date();

        for (let i = 5; i >= 0; i--) {

            const date = new Date(
                now.getFullYear(),
                now.getMonth() - i,
                1
            );

            months.push({

                key: `${date.getFullYear()}-${date.getMonth()}`,

                month: date.toLocaleDateString('en-IN', {

                    month: 'short',

                    year: '2-digit'

                }),

                deposits: 0,

                withdrawals: 0,

                transactions: 0

            });

        }

        filteredTransactions.forEach(transaction => {

            const date = getDate(transaction);

            if (!date) {
                return;
            }

            const key =
                `${date.getFullYear()}-${date.getMonth()}`;

            const month = months.find(
                item => item.key === key
            );

            if (!month) {
                return;
            }

            month.transactions += 1;

            if (getStatus(transaction) !== 'SUCCESS') {
                return;
            }

            const amount = Number(transaction.amount || 0);

            if (getType(transaction) === 'DEPOSIT') {

                month.deposits += amount;

            } else if (getType(transaction) === 'WITHDRAWAL') {

                month.withdrawals += amount;

            }

        });

        return months;

    }, [filteredTransactions]);

    // Daily transaction count for last 7 days
    const weeklyData = useMemo(() => {

        const days = [];

        const today = new Date();

        for (let i = 6; i >= 0; i--) {

            const date = new Date(today);

            date.setDate(today.getDate() - i);

            days.push({

                key: date.toDateString(),

                day: date.toLocaleDateString('en-IN', {

                    weekday: 'short'

                }),

                transactions: 0,

                deposits: 0,

                withdrawals: 0

            });

        }

        filteredTransactions.forEach(transaction => {

            const date = getDate(transaction);

            if (!date) {
                return;
            }

            const day = days.find(
                item => item.key === date.toDateString()
            );

            if (!day) {
                return;
            }

            day.transactions += 1;

            if (getStatus(transaction) !== 'SUCCESS') {
                return;
            }

            if (getType(transaction) === 'DEPOSIT') {

                day.deposits += 1;

            } else if (getType(transaction) === 'WITHDRAWAL') {

                day.withdrawals += 1;

            }

        });

        return days;

    }, [filteredTransactions]);

    // Top 5 customers by successful transaction amount
    const topCustomers = useMemo(() => {

        const customerTotals = {};

        filteredTransactions.forEach(transaction => {

            // Only successful transactions
            if (getStatus(transaction) !== 'SUCCESS') {
                return;
            }

            // Use account number instead of customerId
            const accountNumber = String(
                transaction.accountNumber || ''
            ).trim();

            if (!accountNumber) {
                return;
            }

            // Create customer entry if it does not exist
            if (!customerTotals[accountNumber]) {

                // Find customer using account number
                const customer = customers.find(
                    cus =>
                        String(cus.accountNumber || '').trim() ===
                        accountNumber
                );

                customerTotals[accountNumber] = {

                    accountNumber: accountNumber,

                    name:
                        transaction.customerName ||
                        customer?.fullName ||
                        'Customer',

                    amount: 0,

                    count: 0

                };

            }

            // Add transaction amount
            customerTotals[accountNumber].amount += Number(
                transaction.amount || 0
            );

            // Count successful transactions
            customerTotals[accountNumber].count += 1;

        });

        // Sort by highest transaction amount and show top 5
        return Object.values(customerTotals)
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);

    }, [filteredTransactions, customers]);

    // Recent transactions
    const recentTransactions = useMemo(() => {

        return [...filteredTransactions]

            .sort((a, b) => getDate(b) - getDate(a))

            .slice(0, 7);

    }, [filteredTransactions]);

    // Format transaction date
    const formatDate = (transaction) => {

        const date = getDate(transaction);

        if (!date) {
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

    // Transaction type label
    const getTypeLabel = (transaction) => {

        const type = getType(transaction);

        if (type === 'DEPOSIT') {
            return 'Deposit';
        }

        if (type === 'WITHDRAWAL') {
            return 'Withdrawal';
        }

        return transaction.type || 'Other';

    };

    // Pending profile requests
    const pendingRequests = requests.filter(
        request =>
            String(request.status || '').toUpperCase() === 'PENDING'
    ).length;

    // Loading screen
    if (loading) {

        return (

            <div className="analytics-loading">

                <div className="spinner-border text-primary"></div>

                <p>Preparing banking analytics...</p>

            </div>

        );

    }

    return (

        <div className="analytics-page">

            {/* Header */}
            <section className="analytics-hero">

                <div className="container-fluid analytics-container">

                    <div className="analytics-hero-content">

                        <div>

                            <span className="analytics-eyebrow">

                                <i className="bi bi-graph-up-arrow me-2"></i>

                                SECUREBANK BUSINESS INTELLIGENCE

                            </span>

                            <h1>Banking Analytics</h1>

                            <p>
                                Track financial performance, customer growth
                                and transaction activity from one place.
                            </p>

                            <div className="analytics-breadcrumb">

                                <Link to="/admin/dashboard">
                                    Admin Dashboard
                                </Link>

                                <i className="bi bi-chevron-right"></i>

                                <span>Analytics</span>

                            </div>

                        </div>

                        <div className="analytics-hero-icon">

                            <i className="bi bi-bar-chart-line-fill"></i>

                        </div>

                    </div>

                </div>

            </section>

            <main className="container-fluid analytics-container">

                {/* Error message */}
                {error && (

                    <div className="alert alert-danger">

                        <i className="bi bi-exclamation-triangle me-2"></i>

                        {error}

                        <button
                            className="btn btn-sm btn-outline-danger ms-3"
                            onClick={loadAnalytics}
                        >
                            Retry
                        </button>

                    </div>

                )}

                {/* Page actions and date filter */}
                <div className="analytics-toolbar">

                    <div>

                        <h2>Performance Overview</h2>

                        <p>Analyze your bank's financial activity.</p>

                    </div>

                    <div className="analytics-toolbar-actions">

                        <select
                            className="analytics-period-select"
                            value={period}
                            onChange={e => setPeriod(e.target.value)}
                        >

                            <option value="30days">Last 30 days</option>

                            <option value="90days">Last 90 days</option>

                            <option value="6months">Last 6 months</option>

                            <option value="1year">Last 1 year</option>

                            <option value="all">All time</option>

                        </select>

                        <button
                            className="analytics-refresh-btn"
                            onClick={loadAnalytics}
                            type="button"
                        >

                            <i className="bi bi-arrow-clockwise me-2"></i>

                            Refresh

                        </button>

                    </div>

                </div>

                {/* Financial KPI cards */}
                <div className="row g-4 analytics-kpi-row">

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-kpi-card kpi-blue">

                            <div className="analytics-kpi-icon">
                                <i className="bi bi-wallet2"></i>
                            </div>

                            <span>Total Transaction Volume</span>

                            <h3>
                                {formatCurrency(financialStats.totalVolume)}
                            </h3>

                            <small>
                                Successful deposits + withdrawals
                            </small>

                        </div>

                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-kpi-card kpi-green">

                            <div className="analytics-kpi-icon">
                                <i className="bi bi-arrow-down-left-circle"></i>
                            </div>

                            <span>Total Deposits</span>

                            <h3>
                                {formatCurrency(financialStats.deposits)}
                            </h3>

                            <small>
                                Successful deposit transactions
                            </small>

                        </div>

                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-kpi-card kpi-orange">

                            <div className="analytics-kpi-icon">
                                <i className="bi bi-arrow-up-right-circle"></i>
                            </div>

                            <span>Total Withdrawals</span>

                            <h3>
                                {formatCurrency(financialStats.withdrawals)}
                            </h3>

                            <small>
                                Successful withdrawal transactions
                            </small>

                        </div>

                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-kpi-card kpi-purple">

                            <div className="analytics-kpi-icon">
                                <i className="bi bi-arrow-left-right"></i>
                            </div>

                            <span>Total Transactions</span>

                            <h3>{financialStats.count}</h3>

                            <small>
                                {financialStats.successful} successful
                            </small>

                        </div>

                    </div>

                </div>

                {/* Customer overview */}
                <div className="analytics-section-title">

                    <div>

                        <span>CUSTOMER INSIGHTS</span>

                        <h2>Customer Overview</h2>

                    </div>

                </div>

                <div className="row g-4 analytics-customer-row">

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-small-card">

                            <i className="bi bi-people-fill customer-blue"></i>

                            <div>

                                <span>Total Customers</span>

                                <h3>{customerStats.total}</h3>

                            </div>

                        </div>

                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-small-card">

                            <i className="bi bi-person-check-fill customer-green"></i>

                            <div>

                                <span>Active Customers</span>

                                <h3>{customerStats.active}</h3>

                            </div>

                        </div>

                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-small-card">

                            <i className="bi bi-person-x-fill customer-red"></i>

                            <div>

                                <span>Inactive Customers</span>

                                <h3>{customerStats.inactive}</h3>

                            </div>

                        </div>

                    </div>

                    <div className="col-12 col-sm-6 col-xl-3">

                        <div className="analytics-small-card">

                            <i className="bi bi-cash-stack customer-purple"></i>

                            <div>

                                <span>Combined Account Balances</span>

                                <h3>
                                    {formatCompactCurrency(customerStats.totalBalance)}
                                </h3>

                            </div>

                        </div>

                    </div>

                </div>

                {/* Main charts */}
                <div className="analytics-section-title">

                    <div>

                        <span>FINANCIAL PERFORMANCE</span>

                        <h2>Transaction Analytics</h2>

                    </div>

                </div>

                <div className="row g-4">

                    {/* Monthly financial activity */}
                    <div className="col-12 col-xl-8">

                        <div className="analytics-chart-card">

                            <div className="analytics-chart-heading">

                                <div>

                                    <h4>Monthly Financial Activity</h4>

                                    <p>
                                        Deposits compared with withdrawals
                                    </p>

                                </div>

                                <span className="analytics-chart-tag">
                                    Last 6 months
                                </span>

                            </div>

                            <div className="analytics-chart">

                                <ResponsiveContainer width="100%" height="100%">

                                    <BarChart data={monthlyData}>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis dataKey="month" />

                                        <YAxis tickFormatter={formatCompactCurrency} />

                                        <Tooltip
                                            formatter={value => formatCurrency(value)}
                                        />

                                        <Legend />

                                        <Bar
                                            dataKey="deposits"
                                            name="Deposits"
                                            fill="#16b98a"
                                            radius={[6, 6, 0, 0]}
                                        />

                                        <Bar
                                            dataKey="withdrawals"
                                            name="Withdrawals"
                                            fill="#2764ed"
                                            radius={[6, 6, 0, 0]}
                                        />

                                    </BarChart>

                                </ResponsiveContainer>

                            </div>

                        </div>

                    </div>

                    {/* Account distribution */}
                    <div className="col-12 col-xl-4">

                        <div className="analytics-chart-card">

                            <div className="analytics-chart-heading">

                                <div>

                                    <h4>Account Distribution</h4>

                                    <p>Customer account status</p>

                                </div>

                            </div>

                            <div className="analytics-chart analytics-pie-chart">

                                {accountStatusData.length > 0 ? (

                                    <ResponsiveContainer width="100%" height="100%">

                                        <PieChart>

                                            <Pie
                                                data={accountStatusData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="48%"
                                                innerRadius={58}
                                                outerRadius={95}
                                                paddingAngle={4}
                                            >

                                                {accountStatusData.map((entry, index) => (

                                                    <Cell
                                                        key={entry.name}
                                                        fill={COLORS[index % COLORS.length]}
                                                    />

                                                ))}

                                            </Pie>

                                            <Tooltip />

                                            <Legend />

                                        </PieChart>

                                    </ResponsiveContainer>

                                ) : (

                                    <div className="analytics-no-data">
                                        No customer records available.
                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                    {/* Weekly transaction trend */}
                    <div className="col-12 col-xl-7">

                        <div className="analytics-chart-card">

                            <div className="analytics-chart-heading">

                                <div>

                                    <h4>Weekly Transaction Trend</h4>

                                    <p>
                                        Number of transactions in the last 7 days
                                    </p>

                                </div>

                            </div>

                            <div className="analytics-chart">

                                <ResponsiveContainer width="100%" height="100%">

                                    <LineChart data={weeklyData}>

                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                        />

                                        <XAxis dataKey="day" />

                                        <YAxis allowDecimals={false} />

                                        <Tooltip />

                                        <Legend />

                                        <Line
                                            type="monotone"
                                            dataKey="transactions"
                                            name="Transactions"
                                            stroke="#8157f5"
                                            strokeWidth={3}
                                            dot={{ r: 4 }}
                                        />

                                    </LineChart>

                                </ResponsiveContainer>

                            </div>

                        </div>

                    </div>

                    {/* Transaction status */}
                    <div className="col-12 col-xl-5">

                        <div className="analytics-chart-card">

                            <div className="analytics-chart-heading">

                                <div>

                                    <h4>Transaction Status</h4>

                                    <p>
                                        Transaction success and other statuses
                                    </p>

                                </div>

                            </div>

                            <div className="analytics-chart analytics-pie-chart">

                                {transactionStatusData.length > 0 ? (

                                    <ResponsiveContainer width="100%" height="100%">

                                        <PieChart>

                                            <Pie
                                                data={transactionStatusData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="48%"
                                                outerRadius={95}
                                                paddingAngle={3}
                                                label
                                            >

                                                {transactionStatusData.map((entry, index) => (

                                                    <Cell
                                                        key={entry.name}
                                                        fill={COLORS[index % COLORS.length]}
                                                    />

                                                ))}

                                            </Pie>

                                            <Tooltip />

                                            <Legend />

                                        </PieChart>

                                    </ResponsiveContainer>

                                ) : (

                                    <div className="analytics-no-data">
                                        No transaction records available.
                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

                {/* Banking insights */}
                <div className="analytics-section-title">

                    <div>

                        <span>ACCOUNT ACTIVITY</span>

                        <h2>Banking Insights</h2>

                    </div>

                </div>

                <div className="row g-4">

                    {/* Recent transactions */}
                    <div className="col-12 col-xl-7">

                        <div className="analytics-table-card">

                            <div className="analytics-table-heading">

                                <div>

                                    <h4>Recent Transactions</h4>

                                    <p>
                                        Latest transactions within the selected period
                                    </p>

                                </div>

                                <Link to="/admin/transactions">

                                    View All

                                    <i className="bi bi-arrow-right"></i>

                                </Link>

                            </div>

                            <div className="table-responsive">

                                <table className="table analytics-table align-middle">

                                    <thead>

                                        <tr>

                                            <th>Customer</th>

                                            <th>Type</th>

                                            <th>Amount</th>

                                            <th>Status</th>

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {recentTransactions.length > 0 ? (

                                            recentTransactions.map(transaction => (

                                                <tr key={transaction.id}>

                                                    <td>

                                                        <strong>
                                                            {transaction.customerName || 'Customer'}
                                                        </strong>

                                                        <small>
                                                            {transaction.accountNumber || '-'}
                                                        </small>

                                                    </td>

                                                    <td>
                                                        {getTypeLabel(transaction)}
                                                    </td>

                                                    <td className="analytics-amount">

                                                        {formatCurrency(transaction.amount)}

                                                    </td>

                                                    <td>

                                                        <span className={

                                                            getStatus(transaction) === 'SUCCESS'

                                                                ? 'analytics-status success'

                                                                : 'analytics-status other'

                                                        }>

                                                            {getStatus(transaction)}

                                                        </span>

                                                    </td>

                                                </tr>

                                            ))

                                        ) : (

                                            <tr>

                                                <td colSpan="4" className="text-center py-4">

                                                    No transactions in this period.

                                                </td>

                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>

                    {/* Top customers */}
                    <div className="col-12 col-xl-5">

                        <div className="analytics-table-card">

                            <div className="analytics-table-heading">

                                <div>

                                    <h4>Top Customers</h4>

                                    <p>
                                        By successful transaction amount
                                    </p>

                                </div>

                                <i className="bi bi-trophy-fill analytics-trophy"></i>

                            </div>

                            <div className="analytics-top-customers">

                                {topCustomers.length > 0 ? (

                                    topCustomers.map((customer, index) => (

                                        <div
                                            className="analytics-top-customer"
                                            key={customer.accountNumber}
                                        >

                                            <div className="analytics-rank">
                                                {index + 1}
                                            </div>

                                            <div className="analytics-customer-info">

                                                <strong>
                                                    {customer.name}
                                                </strong>

                                                <small>

                                                    {customer.accountNumber}

                                                    {' · '}

                                                    {customer.count} transactions

                                                </small>

                                            </div>

                                            <strong className="analytics-customer-total">

                                                {formatCompactCurrency(customer.amount)}

                                            </strong>

                                        </div>

                                    ))

                                ) : (

                                    <div className="analytics-no-data">

                                        No customer transaction data available.

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

            </main>

        </div>

    );

}

export default AdminAnalytics;
