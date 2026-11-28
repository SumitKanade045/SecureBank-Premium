
import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
    return (
        <footer className="bank-footer">
            <div className="container py-4">

                <div className="row g-4">

                    <div className="col-md-5">
                        <h4>
                            <i className="bi bi-bank2 me-2"></i>
                            SecureBank
                        </h4>
                        <p className="text-white-50">
                            Your trusted platform for simple
                            and convenient online banking.
                        </p>
                    </div>

                    <div className="col-md-3">
                        <h5>Quick Links</h5>
                        <ul className="footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/contact">Contact Us</Link></li>
                        </ul>
                    </div>

                    <div className="col-md-4">
                        <h5>Contact Information</h5>
                        <p className="text-white-50">
                            <i className="bi bi-envelope me-2"></i>
                            support@securebank.com
                        </p>
                        <p className="text-white-50">
                            <i className="bi bi-geo-alt me-2"></i>
                            Pune, Maharashtra, India
                        </p>
                    </div>

                </div>

                <hr className="border-secondary" />

                <p className="text-center text-white-50 mb-0">
                    © {new Date().getFullYear()} SecureBank.
                    All Rights Reserved.
                </p>

            </div>
        </footer>
    );
}

export default Footer;
