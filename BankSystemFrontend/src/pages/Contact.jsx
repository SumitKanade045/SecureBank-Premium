
import React, { useState } from 'react';
import axios from 'axios';

function Contact() {

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            const response = await axios.post(
                'http://localhost:8080/contact/send',
                formData
            );

            if (response.status === 200) {

                alert('Thank you! Your message has been successfully submitted to the admin.');

                setFormData({
                    name: '',
                    email: '',
                    subject: '',
                    message: ''
                });

            }

        } catch (error) {

            console.log('Contact Error:', error);

            alert(
                error.response?.data?.message ||
                'Unable to submit your message. Please try again.'
            );

        } finally {

            setLoading(false);

        }

    };

    return (
        <div className="container py-5">

            <div className="text-center mb-5">
                <h1 className="fw-bold">Contact Us</h1>
                <p className="text-muted">
                    Have questions? We are here to help.
                </p>
            </div>

            <div className="row g-4">

                <div className="col-md-5">
                    <div className="contact-info">
                        <h3>Get In Touch</h3>

                        <p className="mt-4">
                            <i className="bi bi-geo-alt-fill me-2"></i>
                            Pune, Maharashtra, India
                        </p>

                        <p>
                            <i className="bi bi-envelope-fill me-2"></i>
                            support@securebank.com
                        </p>

                        <p>
                            <i className="bi bi-telephone-fill me-2"></i>
                            +91 9876543210
                        </p>
                    </div>
                </div>

                <div className="col-md-7">
                    <form className="contact-form" onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-control"
                                placeholder="Enter your name"
                                value={formData.name}
                                onChange={handleChange}
                                maxLength="100"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-control"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                maxLength="150"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Subject</label>
                            <input
                                type="text"
                                name="subject"
                                className="form-control"
                                placeholder="Enter message subject"
                                value={formData.subject}
                                onChange={handleChange}
                                maxLength="150"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Message</label>
                            <textarea
                                name="message"
                                className="form-control"
                                rows="4"
                                placeholder="Write your message"
                                value={formData.message}
                                onChange={handleChange}
                                maxLength="3000"
                                required
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Sending...' : 'Send Message'}
                        </button>

                    </form>
                </div>

            </div>
        </div>
    );
}

export default Contact;
