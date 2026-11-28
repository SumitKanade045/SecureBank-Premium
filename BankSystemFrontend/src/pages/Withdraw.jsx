
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/customer';

function Withdraw() {

    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [amount, setAmount] = useState('');
    const [password, setPassword] = useState('');
    const [description, setDescription] = useState('Cash Withdrawal');

    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Load customer details
    useEffect(() => {
        loadCustomer();
    }, []);

    const loadCustomer = async () => {
        try {
            setPageLoading(true);
            setError('');

            const savedUser = localStorage.getItem('bankUser');

            if (!savedUser) {
                navigate('/login');
                return;
            }

            const user = JSON.parse(savedUser);

            if (!user.id) {
                setError('Customer login information is incomplete.');
                return;
            }

            const response = await axios.get(
                `${API_URL}/getCustomerBy/${user.id}`
            );

            setCustomer(response.data);

        } catch (err) {
            console.error('Customer Loading Error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load account information.'
            );

        } finally {
            setPageLoading(false);
        }
    };

    // Format currency
    const formatAmount = (value) => {
        return Number(value || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    // Handle withdrawal
    const handleWithdraw = async (event) => {

        event.preventDefault();

        setError('');
        setSuccess('');

        if (loading) {
            return;
        }

        if (!amount || Number(amount) <= 0) {
            setError('Please enter a valid withdrawal amount.');
            return;
        }

        if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
            setError('Enter a valid amount with maximum 2 decimal places.');
            return;
        }

        const withdrawAmount = Number(amount);

        if (withdrawAmount > 1000000) {
            setError('Maximum withdrawal limit is ₹10,00,000.');
            return;
        }

        if (!password.trim()) {
            setError('Please enter your account password.');
            return;
        }

        if (!description.trim()) {
            setError('Please select a withdrawal description.');
            return;
        }

        try {
            setLoading(true);

            const savedUser = localStorage.getItem('bankUser');

            if (!savedUser) {
                navigate('/login');
                return;
            }

            const user = JSON.parse(savedUser);

            if (!customer || !customer.accountNumber) {
                setError('Customer account information is unavailable.');
                return;
            }

            // Prepare withdrawal request body
            const withdrawalData = {
                amount: withdrawAmount,
                description: description.trim()
            };

            // Call Spring Boot withdrawal API
            const response = await axios.post(
                `${API_URL}/withdrawalMoney/${encodeURIComponent(customer.accountNumber)}/${encodeURIComponent(password)}`,
                withdrawalData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            const result = response.data;

            if (
                typeof result === 'string' &&
                result.toLowerCase().includes('successful')
            ) {

                setSuccess(
                    `₹${formatAmount(withdrawAmount)} withdrawn successfully!`
                );

                setAmount('');
                setPassword('');
                setDescription('Cash Withdrawal');

                // Load updated customer balance from backend
                const customerResponse = await axios.get(
                    `${API_URL}/getCustomerBy/${user.id}`
                );

                setCustomer(customerResponse.data);

            } else {

                setError(
                    typeof result === 'string'
                        ? result
                        : 'Withdrawal could not be completed.'
                );
            }

        } catch (err) {

            console.error('Withdrawal Error:', err);

            if (err.response) {
                setError(
                    typeof err.response.data === 'string'
                        ? err.response.data
                        : err.response.data?.message ||
                        'Withdrawal failed. Please try again.'
                );
            } else if (err.request) {
                setError(
                    'Unable to connect to the backend. Please check Spring Boot.'
                );
            } else {
                setError(err.message || 'Something went wrong.');
            }

        } finally {
            setLoading(false);
        }
    };

    if (pageLoading) {
        return (
            <div className="container text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading account details...</p>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">
                    {error || 'Customer account not found.'}
                </div>

                <Link to="/customer/dashboard" className="btn btn-primary">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="money-page">

            {/* Page Header */}
            <section className="inner-hero">
                <div className="container">

                    <span className="hero-tag">
                        <i className="bi bi-wallet2 me-2"></i>
                        SECUREBANK MONEY WITHDRAWAL
                    </span>

                    <h1>Withdraw Money</h1>

                    <p>
                        Withdraw money from your account securely and easily.
                    </p>

                </div>
            </section>

            <div className="container py-5">

                <div className="row g-4">

                    {/* Withdrawal Form */}
                    <div className="col-lg-7">

                        <div className="money-form-card">

                            <div className="mb-4">
                                <h3 className="fw-bold">
                                    <i className="bi bi-cash-stack me-2"></i>
                                    Withdrawal Details
                                </h3>

                                <p className="text-muted">
                                    Enter the amount and verify your account password.
                                </p>
                            </div>

                            {/* Error Message */}
                            {error && (
                                <div className="alert alert-danger">
                                    <i className="bi bi-exclamation-circle me-2"></i>
                                    {error}
                                </div>
                            )}

                            {/* Success Message */}
                            {success && (
                                <div className="alert alert-success">
                                    <i className="bi bi-check-circle me-2"></i>
                                    {success}
                                </div>
                            )}

                            <form onSubmit={handleWithdraw}>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Account Holder Name
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={customer.fullName || ''}
                                        readOnly
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Account Number
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={customer.accountNumber || ''}
                                        readOnly
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Available Balance
                                    </label>

                                    <div className="balance-card">
                                        <h2 className="mb-0">
                                            ₹{formatAmount(customer.balance)}
                                        </h2>

                                        <small>
                                            Available account balance
                                        </small>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Withdrawal Amount (₹)
                                    </label>

                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="Enter withdrawal amount"
                                        value={amount}
                                        onChange={(e) => {
                                            setAmount(e.target.value);
                                            setError('');
                                            setSuccess('');
                                        }}
                                        min="0.01"
                                        max="1000000"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Withdrawal Description
                                    </label>

                                    <select
                                        className="form-select"
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                    >
                                        <option value="Cash Withdrawal">
                                            Cash Withdrawal
                                        </option>

                                        <option value="ATM Withdrawal">
                                            ATM Withdrawal
                                        </option>

                                        <option value="Personal Expenses">
                                            Personal Expenses
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>
                                    </select>
                                </div>

                                {/* Password */}
                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Account Password
                                    </label>

                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Enter your account password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setError('');
                                        }}
                                        required
                                    />

                                    <small className="text-muted">
                                        Enter your password to authorize this withdrawal.
                                    </small>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary premium-btn money-submit w-100"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Processing Withdrawal...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-arrow-up-circle me-2"></i>
                                            Withdraw Money
                                        </>
                                    )}
                                </button>

                            </form>

                        </div>

                    </div>

                    {/* Right Side Information */}
                    <div className="col-lg-5">

                        <div className="money-side-card mb-4">

                            <div className="text-center mb-3">
                                <i className="bi bi-shield-lock display-3"></i>

                                <h4 className="fw-bold mt-3">
                                    Secure Withdrawal
                                </h4>

                                <p className="text-muted">
                                    Your account balance is updated after
                                    a successful withdrawal.
                                </p>
                            </div>

                            <hr />

                            <h6 className="fw-bold">
                                Withdrawal Guidelines
                            </h6>

                            <ul className="mt-3">
                                <li className="mb-2">
                                    Enter a valid withdrawal amount.
                                </li>

                                <li className="mb-2">
                                    Maintain sufficient account balance.
                                </li>

                                <li className="mb-2">
                                    Maximum demo withdrawal is ₹10,00,000.
                                </li>

                                <li className="mb-2">
                                    Every successful withdrawal is recorded
                                    in transaction history.
                                </li>
                            </ul>

                        </div>

                        <div className="money-side-card">

                            <h5 className="fw-bold">
                                Need Help?
                            </h5>

                            <p className="text-muted">
                                Check your recent transactions to verify
                                your withdrawal.
                            </p>

                            <Link
                                to="/customer/transactions"
                                className="btn btn-outline-primary w-100"
                            >
                                <i className="bi bi-clock-history me-2"></i>
                                Transaction History
                            </Link>

                        </div>

                    </div>

                </div>

                <div className="mt-4">
                    <Link
                        to="/customer/dashboard"
                        className="btn btn-outline-secondary"
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Back to Dashboard
                    </Link>
                </div>

            </div>

        </div>
    );
}

export default Withdraw;
