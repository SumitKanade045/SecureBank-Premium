
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
const API_URL = 'http://localhost:8080/admin';

function AdminLogin() {

    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password.trim()) {
            setError('Please enter your email and password.');
            return;
        }

        try {
            setLoading(true);

            // Call Spring Boot Admin Login API
            const response = await axios.get(
                `${API_URL}/login/${encodeURIComponent(email.trim())}/${encodeURIComponent(password)}`
            );

            // Backend returns an Admin object
            const admin = Array.isArray(response.data)
                ? response.data[0]
                : response.data;

            // Check whether admin exists
            if (!admin || !admin.id) {
                setError('Invalid administrator email or password.');
                return;
            }

            // Check admin account status
            if (
                String(admin.status || '').trim().toUpperCase() !== 'ACTIVE'
            ) {
                setError('Your administrator account is inactive.');
                return;
            }

            // Check admin role
            if (
                String(admin.role || '').trim().toUpperCase() !== 'ADMIN'
            ) {
                setError('You are not authorized to access the admin portal.');
                return;
            }

            // Store logged-in admin details
            const loggedInAdmin = {
                id: admin.id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role,
                status: admin.status
            };

            localStorage.setItem(
                'bankUser',
                JSON.stringify(loggedInAdmin)
            );

            window.dispatchEvent(new Event('authChanged'));

            navigate('/admin/dashboard');

        } catch (error) {
            console.error('Admin Login Error:', error);

            if (error.response) {
                setError(
                    typeof error.response.data === 'string'
                        ? error.response.data
                        : 'Invalid administrator email or password.'
                );
            } else if (error.request) {
                setError('Unable to connect to Spring Boot. Check whether the backend is running.');
            } else {
                setError('Something went wrong. Please try again.');
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">

            <div className="admin-glow admin-glow-one"></div>
            <div className="admin-glow admin-glow-two"></div>

            <div className="container py-5">

                <div className="admin-login-wrapper">

                    <div className="row g-0">

                        <div className="col-lg-6">

                            <div className="admin-login-left">

                                <div className="admin-brand">
                                    <div className="admin-brand-icon">
                                        <i className="bi bi-bank2"></i>
                                    </div>

                                    <div>
                                        <h3>
                                            Secure<span>Bank</span>
                                        </h3>
                                        <small>PREMIUM BANKING</small>
                                    </div>
                                </div>

                                <div className="admin-welcome-content">

                                    <div className="admin-security-badge">
                                        <i className="bi bi-shield-check me-2"></i>
                                        SECURE ADMINISTRATION
                                    </div>

                                    <h1>
                                        Control Your
                                        <span> Banking World.</span>
                                    </h1>

                                    <p>
                                        Manage customers, monitor transactions
                                        and oversee banking operations through
                                        your centralized administration portal.
                                    </p>

                                    <div className="admin-feature-list">

                                        <div>
                                            <i className="bi bi-people-fill"></i>
                                            <span>Customer Management</span>
                                        </div>

                                        <div>
                                            <i className="bi bi-graph-up-arrow"></i>
                                            <span>Banking Analytics</span>
                                        </div>

                                        <div>
                                            <i className="bi bi-shield-lock-fill"></i>
                                            <span>Account Administration</span>
                                        </div>

                                    </div>

                                </div>

                                <div className="admin-left-footer">
                                    <i className="bi bi-lock-fill me-2"></i>
                                    SecureBank Administration Portal
                                </div>

                            </div>

                        </div>

                        <div className="col-lg-6">

                            <div className="admin-login-right">

                                <div className="admin-login-form-container">

                                    <div className="admin-login-icon">
                                        <i className="bi bi-person-lock"></i>
                                    </div>

                                    <div className="mb-4">
                                        <span className="admin-form-subtitle">
                                            WELCOME BACK
                                        </span>

                                        <h2>Admin Login</h2>

                                        <p>
                                            Enter your credentials to access
                                            your administrator account.
                                        </p>
                                    </div>

                                    {error && (
                                        <div className="admin-error">
                                            <i className="bi bi-exclamation-circle-fill me-2"></i>
                                            {error}
                                        </div>
                                    )}

                                    <form onSubmit={handleLogin}>

                                        <div className="admin-input-group">

                                            <label>Email Address</label>

                                            <div className="admin-input-box">
                                                <i className="bi bi-envelope"></i>

                                                <input
                                                    type="email"
                                                    placeholder="admin@securebank.com"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required
                                                />
                                            </div>

                                        </div>

                                        <div className="admin-input-group mt-4">

                                            <label>Password</label>

                                            <div className="admin-input-box">
                                                <i className="bi bi-lock"></i>

                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="Enter your password"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    required
                                                />

                                                <button
                                                    type="button"
                                                    className="admin-eye-btn"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                >
                                                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                                                </button>

                                            </div>

                                        </div>

                                        <button
                                            type="submit"
                                            className="admin-login-btn mt-4"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Authenticating...
                                                </>
                                            ) : (
                                                <>
                                                    Access Admin Dashboard
                                                    <i className="bi bi-arrow-right ms-2"></i>
                                                </>
                                            )}
                                        </button>

                                    </form>

                                    <div className="admin-login-divider">
                                        <span>SECURE ACCESS</span>
                                    </div>

                                    <div className="admin-security-info">
                                        <i className="bi bi-shield-check"></i>

                                        <div>
                                            <strong>Protected Admin Portal</strong>
                                            <small>
                                                Authorized administrator access only
                                            </small>
                                        </div>
                                    </div>

                                    <div className="admin-back-link">
                                        <Link to="/">
                                            <i className="bi bi-arrow-left me-2"></i>
                                            Back to SecureBank Home
                                        </Link>
                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                <p className="admin-copyright">
                    © 2026 SecureBank Premium. All rights reserved.
                </p>

            </div>

        </div>
    );
}

export default AdminLogin;
