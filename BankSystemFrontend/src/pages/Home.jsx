
import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div className="premium-home">

            {/* Hero Section */}
            <section className="premium-hero">
                <div className="hero-glow glow-one"></div>
                <div className="hero-glow glow-two"></div>

                <div className="container position-relative">
                    <div className="row align-items-center min-vh-75">

                        <div className="col-lg-6 hero-content">
                            <div className="hero-label">
                                <span className="live-dot"></span>
                                YOUR FUTURE, FINANCIALLY SECURE
                            </div>

                            <h1>
                                Banking that
                                <br />
                                moves <span>you forward.</span>
                            </h1>

                            <p className="hero-description">
                                Experience smarter banking with complete
                                control over your money. Simple, secure
                                and designed around your life.
                            </p>

                            <div className="hero-buttons">
                                <Link to="/register" className="premium-btn">
                                    Open Your Account
                                    <i className="bi bi-arrow-up-right"></i>
                                </Link>

                                <Link to="/login" className="secondary-btn">
                                    <i className="bi bi-play-circle"></i>
                                    Explore Banking
                                </Link>
                            </div>

                            <div className="hero-trust">
                                <div className="trust-icon">
                                    <i className="bi bi-shield-check"></i>
                                </div>
                                <div>
                                    <strong>Security comes first</strong>
                                    <small>Your finances deserve protection.</small>
                                </div>
                            </div>
                        </div>

                        {/* Floating Banking Card */}
                        <div className="col-lg-6">
                            <div className="bank-visual">

                                <div className="floating-circle circle-one"></div>
                                <div className="floating-circle circle-two"></div>

                                <div className="bank-card">
                                    <div className="card-top">
                                        <span>SecureBank</span>
                                        <i className="bi bi-wifi"></i>
                                    </div>

                                    <div className="card-chip">
                                        <i className="bi bi-cpu"></i>
                                    </div>

                                    <h3>•••• &nbsp; •••• &nbsp; •••• &nbsp; 2048</h3>

                                    <div className="card-bottom">
                                        <div>
                                            <small>CARD HOLDER</small>
                                            <strong>YOUR NAME</strong>
                                        </div>
                                        <i className="bi bi-credit-card-2-front"></i>
                                    </div>
                                </div>

                                <div className="floating-info balance-info">
                                    <div className="info-icon">
                                        <i className="bi bi-wallet2"></i>
                                    </div>
                                    <div>
                                        <small>Smart Banking</small>
                                        <strong>Made Simple</strong>
                                    </div>
                                </div>

                                <div className="floating-info security-info">
                                    <i className="bi bi-shield-fill-check"></i>
                                    <span>Secure Experience</span>
                                </div>

                            </div>
                        </div>

                    </div>
                </div>

                <div className="hero-bottom-line"></div>
            </section>

            {/* Statistics */}
            <section className="stats-section">
                <div className="container">
                    <div className="row text-center g-4">

                        <div className="col-6 col-md-3">
                            <h2>24/7</h2>
                            <p>Banking Access</p>
                        </div>

                        <div className="col-6 col-md-3">
                            <h2>100%</h2>
                            <p>Digital Convenience</p>
                        </div>

                        <div className="col-6 col-md-3">
                            <h2>Easy</h2>
                            <p>Account Management</p>
                        </div>

                        <div className="col-6 col-md-3">
                            <h2>Smart</h2>
                            <p>Money Management</p>
                        </div>

                    </div>
                </div>
            </section>

            {/* Services */}
            <section className="premium-services">
                <div className="container">

                    <div className="section-heading">
                        <span>WHAT WE OFFER</span>
                        <h2>Everything you need.<br />
                            <span>All in one place.</span>
                        </h2>
                        <p>
                            Manage your everyday banking activities
                            with a simple and convenient experience.
                        </p>
                    </div>

                    <div className="row g-4">

                        <div className="col-md-4">
                            <div className="premium-service-card">
                                <div className="service-icon blue-icon">
                                    <i className="bi bi-wallet2"></i>
                                </div>
                                <h4>Check Balance</h4>
                                <p>
                                    Keep track of your available balance
                                    and stay in control of your finances.
                                </p>
                                <Link to="/login">
                                    Explore <i className="bi bi-arrow-right"></i>
                                </Link>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="premium-service-card featured-card">
                                <div className="service-icon purple-icon">
                                    <i className="bi bi-cash-stack"></i>
                                </div>
                                <h4>Deposit Money</h4>
                                <p>
                                    Manage your deposits and keep your
                                    account information up to date.
                                </p>
                                <Link to="/login">
                                    Explore <i className="bi bi-arrow-right"></i>
                                </Link>
                            </div>
                        </div>

                        <div className="col-md-4">
                            <div className="premium-service-card">
                                <div className="service-icon green-icon">
                                    <i className="bi bi-arrow-left-right"></i>
                                </div>
                                <h4>Withdraw Money</h4>
                                <p>
                                    Access your account and manage
                                    withdrawals conveniently.
                                </p>
                                <Link to="/login">
                                    Explore <i className="bi bi-arrow-right"></i>
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="premium-why">
                <div className="container">
                    <div className="row align-items-center g-5">

                        <div className="col-lg-6">
                            <span className="section-tag">WHY SECUREBANK</span>

                            <h2>
                                Banking should be
                                <span> effortless.</span>
                            </h2>

                            <p>
                                Your time and money matter. That's why
                                we focus on making banking simple,
                                convenient and accessible.
                            </p>

                            <div className="why-feature">
                                <i className="bi bi-shield-lock-fill"></i>
                                <div>
                                    <h5>Security Focused</h5>
                                    <p>Built with customer account protection in mind.</p>
                                </div>
                            </div>

                            <div className="why-feature">
                                <i className="bi bi-lightning-charge-fill"></i>
                                <div>
                                    <h5>Simple Operations</h5>
                                    <p>Manage your everyday banking with ease.</p>
                                </div>
                            </div>

                            <div className="why-feature">
                                <i className="bi bi-clock-fill"></i>
                                <div>
                                    <h5>Convenient Access</h5>
                                    <p>Access your banking dashboard whenever you need it.</p>
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="why-visual">
                                <div className="why-visual-icon">
                                    <i className="bi bi-bank2"></i>
                                </div>
                                <h3>Banking for a better tomorrow.</h3>
                                <p>Simple. Smart. Secure.</p>
                                <div className="visual-decoration"></div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="premium-cta">
                <div className="container text-center">
                    <span>YOUR BANKING JOURNEY STARTS HERE</span>
                    <h2>Ready to experience<br /> smarter banking?</h2>
                    <p>Create your account and take control of your finances.</p>

                    <Link to="/register" className="premium-btn">
                        Get Started Today
                        <i className="bi bi-arrow-up-right"></i>
                    </Link>
                </div>
            </section>

        </div>
    );
}

export default Home;
