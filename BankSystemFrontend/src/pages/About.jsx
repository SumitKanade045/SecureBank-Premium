
import React from 'react';

function About() {
    return (
        <div className="container py-5">
            <div className="text-center mb-5">
                <h1 className="fw-bold">About SecureBank</h1>
                <p className="text-muted">
                    Making banking simple, accessible and convenient.
                </p>
            </div>

            <div className="row align-items-center g-4">
                <div className="col-md-6">
                    <i className="bi bi-bank about-icon"></i>
                </div>

                <div className="col-md-6">
                    <h2>Welcome to SecureBank</h2>
                    <p>
                        SecureBank is an online banking management
                        application designed to make banking operations
                        simple and convenient.
                    </p>
                    <p>
                        Customers can manage their accounts, check
                        balances, deposit money, withdraw money and
                        view transaction history through one platform.
                    </p>
                    <p>
                        Our goal is to provide a user-friendly
                        banking experience.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default About;
