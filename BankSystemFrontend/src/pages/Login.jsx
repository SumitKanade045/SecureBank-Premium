
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function Login() {

    const navigate = useNavigate();

    const API_URL = 'http://localhost:8080/admin/viewAllCustomers';

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

        setErrors({
            ...errors,
            [name]: '',
            login: ''
        });
    };

    // Validate form
    const validateForm = () => {

        let newErrors = {};

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            newErrors.email = 'Enter a valid email address';
        }

        if (!formData.password.trim()) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Login customer


const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
        return;
    }

    try {
        setLoading(true);

        const email = formData.email.trim().toLowerCase();
        const password = formData.password;

        // Call Spring Boot customer login API
        const response = await axios.get(
            `http://localhost:8080/customer/login/${encodeURIComponent(email)}/${encodeURIComponent(password)}`
        );

        // Backend returns one Customer object, not an array
        const customer = response.data;

        if (!customer) {
            setErrors({
                login: 'Invalid email or password. Please try again.'
            });
            return;
        }

        // Check account status
        if (customer.status !== 'ACTIVE') {
            setErrors({
                login: 'Your account is inactive. Please contact the bank.'
            });
            return;
        }

        // Store customer details
        const loggedInUser = {
            id: customer.id,
            accountNumber: customer.accountNumber,
            fullName: customer.fullName,
            email: customer.email,
            phone: customer.phone,
            role: customer.role,
            accountType: customer.accountType
        };

        localStorage.setItem(
            'bankUser',
            JSON.stringify(loggedInUser)
        );

        // Notify Navbar
        window.dispatchEvent(new Event('authChanged'));

        // Navigate to customer dashboard
        navigate('/customer/dashboard');

    } catch (error) {
        console.error('Login Error:', error);

        if (error.response) {
            console.log('Backend status:', error.response.status);
            console.log('Backend response:', error.response.data);

            setErrors({
                login: error.response.data?.message ||
                    'Invalid email or password. Please try again.'
            });
        } else {
            setErrors({
                login: 'Cannot connect to the server. Please check whether Spring Boot is running.'
            });
        }

    } finally {
        setLoading(false);
    }
};


    return (

        <div className="login-page">

            {/* Login Header */}
            <section className="inner-hero">

                <div className="container text-center">

                    <span className="hero-label">
                        <i className="bi bi-shield-lock me-2"></i>
                        SECUREBANK ONLINE BANKING
                    </span>

                    <h1 className="mt-3">
                        Welcome Back
                    </h1>

                    <p>
                        Login to manage your money securely.
                    </p>

                </div>

            </section>

            {/* Login Form */}
            <section className="auth-section">

                <div className="container">

                    <div className="auth-card mx-auto">

                        {/* Intro */}
                        <div className="auth-intro text-center">

                            <div className="mb-3">
                                <i className="bi bi-bank2 fs-1"></i>
                            </div>

                            <h2>Customer Login</h2>

                            <p>
                                Enter your registered email and password.
                            </p>

                        </div>

                        <form
                            className="auth-form"
                            onSubmit={handleSubmit}
                            noValidate
                        >

                            {/* General Error */}
                            {errors.login && (
                                <div className="alert alert-danger">
                                    <i className="bi bi-exclamation-circle me-2"></i>
                                    {errors.login}
                                </div>
                            )}

                            {/* Email */}
                            <div className="mb-4">

                                <label className="form-label">
                                    Email Address *
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text">
                                        <i className="bi bi-envelope"></i>
                                    </span>

                                    <input
                                        type="email"
                                        name="email"
                                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        placeholder="Enter registered email"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />

                                </div>

                                {errors.email && (
                                    <div className="text-danger small mt-1">
                                        {errors.email}
                                    </div>
                                )}

                            </div>

                            {/* Password */}
                            <div className="mb-4">

                                <label className="form-label">
                                    Password *
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text">
                                        <i className="bi bi-lock"></i>
                                    </span>

                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />

                                    <button
                                        type="button"
                                        className="input-group-text"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        <i className={`bi ${
                                            showPassword
                                                ? 'bi-eye-slash'
                                                : 'bi-eye'
                                        }`}></i>
                                    </button>

                                </div>

                                {errors.password && (
                                    <div className="text-danger small mt-1">
                                        {errors.password}
                                    </div>
                                )}

                            </div>

                            {/* Remember Information */}
                            <div className="d-flex justify-content-between align-items-center mb-4">

                                <span className="small text-secondary">
                                    <i className="bi bi-shield-check me-1"></i>
                                    Secure Customer Login
                                </span>

                                <Link
                                    to="/contact"
                                    className="small"
                                >
                                    Need Help?
                                </Link>

                            </div>

                            {/* Login Button */}
                            <button
                                type="submit"
                                className="btn premium-btn w-100"
                                disabled={loading}
                            >

                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Logging In...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-box-arrow-in-right me-2"></i>
                                        Login to Account
                                    </>
                                )}

                            </button>

                            {/* Register Link */}
                            <div className="auth-switch text-center mt-4">

                                Don't have an account?

                                <Link
                                    to="/register"
                                    className="ms-2"
                                >
                                    Open Account
                                </Link>

                            </div>

                        </form>

                    </div>

                </div>

            </section>

        </div>
    );
}

export default Login;
