
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/customer';

function Deposit() {

    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    // Format amount in Indian currency
    const formatAmount = (value) => {
        return Number(value || 0).toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2
        });
    };

    // Load customer details
    useEffect(() => {

        const loadCustomer = async () => {

            try {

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

                const response = await axios.get(
                    `${API_URL}/getCustomerBy/${user.id}`
                );

                if (response.data) {
                    setCustomer(response.data);
                } else {
                    setError('Customer account not found.');
                }

            } catch (error) {

                console.error('Customer loading error:', error);

                setError(
                    'Unable to load your account details. Please try again.'
                );

            } finally {

                setPageLoading(false);
            }
        };

        loadCustomer();

    }, [navigate]);

    // Handle amount input
    const handleAmountChange = (e) => {
        setAmount(e.target.value);
        setError('');
        setSuccess('');
    };

    // Deposit money using Spring Boot API
    const handleDeposit = async (e) => {

        e.preventDefault();

        setError('');
        setSuccess('');

        if (!customer) {
            setError('Customer account not found.');
            return;
        }

        const depositAmount = Number(amount);

        if (!amount || !Number.isFinite(depositAmount)) {
            setError('Please enter a valid deposit amount.');
            return;
        }

        if (depositAmount <= 0) {
            setError('Deposit amount must be greater than zero.');
            return;
        }

        if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
            setError('Enter an amount with a maximum of 2 decimal places.');
            return;
        }

        if (depositAmount > 1000000) {
            setError('For this demo, the maximum deposit is ₹10,00,000.');
            return;
        }

        try {

            setLoading(true);

            // Prepare deposit data according to Deposite entity
            const depositData = {
                amount: depositAmount,
                description: description.trim() || 'Cash Deposit'
            };

            // Call Spring Boot deposit endpoint
            const response = await axios.post(
                `${API_URL}/depositeMoney/${customer.accountNumber}`,
                depositData
            );

            console.log('Deposit response:', response.data);

            // Refresh customer details to get updated balance
            const customerResponse = await axios.get(
                `${API_URL}/getCustomerBy/${customer.id}`
            );

            setCustomer(customerResponse.data);

            // Clear form
            setAmount('');
            setDescription('');

            setSuccess(
                typeof response.data === 'string'
                    ? response.data
                    : `Successfully deposited ${formatAmount(depositAmount)}.`
            );

        } catch (error) {

            console.error('Deposit error:', error);

            if (error.response) {

                console.log('Backend status:', error.response.status);
                console.log('Backend response:', error.response.data);

                setError(
                    typeof error.response.data === 'string'
                        ? error.response.data
                        : error.response.data?.message ||
                          'Deposit failed. Please check your account details.'
                );

            } else {

                setError(
                    'Cannot connect to the server. Please check whether Spring Boot is running.'
                );
            }

        } finally {

            setLoading(false);
        }
    };

    if (pageLoading) {
        return (
            <div className="container text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading your account...</p>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="container text-center py-5">
                <h3>Account details could not be loaded.</h3>

                {error && (
                    <div className="alert alert-danger mt-3">
                        {error}
                    </div>
                )}

                <Link to="/login" className="btn premium-btn mt-3">
                    Login Again
                </Link>
            </div>
        );
    }

    return (

        <div className="money-page">

            {/* Page Header */}
            <section className="inner-hero">
                <div className="container text-center">

                    <span className="hero-label">
                        <i className="bi bi-wallet2 me-2"></i>
                        SECUREBANK MONEY SERVICES
                    </span>

                    <h1 className="mt-3">Deposit Money</h1>

                    <p>
                        Add money to your SecureBank account quickly and easily.
                    </p>

                </div>
            </section>

            {/* Deposit Section */}
            <section className="container py-5">

                <div className="money-layout">

                    {/* Deposit Form */}
                    <div className="money-form-card">

                        <div className="mb-4">
                            <span className="hero-label">
                                <i className="bi bi-plus-circle me-2"></i>
                                ADD MONEY
                            </span>

                            <h2 className="mt-3">Make a Deposit</h2>

                            <p className="text-secondary">
                                Enter the amount you want to add to your account.
                            </p>
                        </div>

                        {error && (
                            <div className="alert alert-danger">
                                <i className="bi bi-exclamation-circle me-2"></i>
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="alert alert-success">
                                <i className="bi bi-check-circle me-2"></i>
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleDeposit}>

                            <div className="mb-4">

                                <label className="form-label">
                                    Deposit Amount (₹) *
                                </label>

                                <div className="input-group input-group-lg">

                                    <span className="input-group-text">
                                        ₹
                                    </span>

                                    <input
                                        type="number"
                                        className="form-control"
                                        placeholder="Enter deposit amount"
                                        value={amount}
                                        onChange={handleAmountChange}
                                        min="0.01"
                                        max="1000000"
                                        step="0.01"
                                        disabled={loading}
                                        required
                                    />

                                </div>

                                <small className="text-secondary">
                                    Maximum demo deposit: ₹10,00,000
                                </small>

                            </div>

                            <div className="mb-4">

                                <label className="form-label">
                                    Description
                                </label>

                                <textarea
                                    className="form-control"
                                    rows="3"
                                    placeholder="Enter deposit description (optional)"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    maxLength="150"
                                    disabled={loading}
                                ></textarea>

                            </div>

                            <div className="mb-4">

                                <label className="form-label">
                                    Deposit Method
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    value="Demo Account Deposit"
                                    readOnly
                                />

                                <small className="text-secondary">
                                    This project simulates deposits. It does not
                                    process real payments.
                                </small>

                            </div>

                            <button
                                type="submit"
                                className="btn premium-btn money-submit w-100"
                                disabled={loading}
                            >

                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Processing Deposit...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-plus-circle me-2"></i>
                                        Deposit Money
                                    </>
                                )}

                            </button>

                        </form>

                    </div>

                    {/* Account Information */}
                    <div className="money-side-card">

                        <div className="mb-4">
                            <i className="bi bi-bank2 fs-1"></i>

                            <h4 className="mt-3">Account Overview</h4>

                            <p className="text-secondary">
                                Your current account information.
                            </p>
                        </div>

                        <div className="mb-4">
                            <span className="text-secondary small">
                                Account Holder
                            </span>

                            <h5>{customer.fullName}</h5>
                        </div>

                        <div className="mb-4">
                            <span className="text-secondary small">
                                Account Number
                            </span>

                            <h5>{customer.accountNumber}</h5>
                        </div>

                        <div className="mb-4">
                            <span className="text-secondary small">
                                Account Type
                            </span>

                            <h5>{customer.accountType}</h5>
                        </div>

                        <div className="balance-card">
                            <span className="small">
                                Available Balance
                            </span>

                            <h2 className="mt-2">
                                {formatAmount(customer.balance)}
                            </h2>

                            <i className="bi bi-wallet2 fs-2"></i>
                        </div>

                        <div className="mt-4">

                            <Link
                                to="/customer/dashboard"
                                className="dashboard-link"
                            >
                                <i className="bi bi-arrow-left me-2"></i>
                                Back to Dashboard
                            </Link>

                        </div>

                    </div>

                </div>

            </section>

        </div>
    );
}

export default Deposit;
