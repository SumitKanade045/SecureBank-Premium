
import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8080/customer';

function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        dob: '',
        gender: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        occupation: '',
        accountType: 'SAVINGS',
        initialDeposit: '0',
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // Handle input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        setErrors((previousErrors) => ({
            ...previousErrors,
            [name]: ''
        }));
    };

    // Calculate age
    const calculateAge = (dob) => {

        const birthDate = new Date(dob);
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();

        const monthDifference =
            today.getMonth() - birthDate.getMonth();

        if (
            monthDifference < 0 ||
            (monthDifference === 0 &&
                today.getDate() < birthDate.getDate())
        ) {
            age--;
        }

        return age;
    };

    // Form validation
    const validateForm = () => {

        const newErrors = {};

        // Full Name
        if (!formData.fullName.trim()) {

            newErrors.fullName = 'Full name is required';

        } else if (
            !/^[A-Za-z][A-Za-z .'-]{2,59}$/.test(formData.fullName.trim())
        ) {

            newErrors.fullName = 'Enter a valid full name';
        }

        // Email
        if (!formData.email.trim()) {

            newErrors.email = 'Email is required';

        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
        ) {

            newErrors.email = 'Enter a valid email address';
        }

        // Mobile Number
        const mobile = formData.phone.replace(/\D/g, '').slice(-10);

        if (!formData.phone.trim()) {

            newErrors.phone = 'Mobile number is required';

        } else if (!/^[6-9]\d{9}$/.test(mobile)) {

            newErrors.phone =
                'Enter a valid 10-digit Indian mobile number';
        }

        // Date of Birth
        if (!formData.dob) {

            newErrors.dob = 'Date of birth is required';

        } else {

            const age = calculateAge(formData.dob);

            if (age < 18) {

                newErrors.dob = 'You must be at least 18 years old';

            } else if (age > 120) {

                newErrors.dob = 'Enter a valid date of birth';
            }
        }

        // Gender
        if (!formData.gender) {
            newErrors.gender = 'Please select your gender';
        }

        // Address
        if (!formData.address.trim()) {

            newErrors.address = 'Address is required';

        } else if (formData.address.trim().length < 10) {

            newErrors.address =
                'Address must contain at least 10 characters';
        }

        // City
        if (!formData.city.trim()) {
            newErrors.city = 'City is required';
        }

        // State
        if (!formData.state.trim()) {
            newErrors.state = 'State is required';
        }

        // PIN Code
        if (!formData.pincode.trim()) {

            newErrors.pincode = 'PIN code is required';

        } else if (!/^[1-9][0-9]{5}$/.test(formData.pincode)) {

            newErrors.pincode = 'Enter a valid 6-digit PIN code';
        }

        // Occupation
        if (!formData.occupation.trim()) {
            newErrors.occupation = 'Occupation is required';
        }

        // Account Type
        if (!formData.accountType) {
            newErrors.accountType = 'Please select account type';
        }

        // Initial Deposit
        if (
            formData.initialDeposit === '' ||
            !/^\d+(\.\d{1,2})?$/.test(formData.initialDeposit) ||
            Number(formData.initialDeposit) < 0
        ) {

            newErrors.initialDeposit =
                'Enter a valid deposit amount';
        }

        // Password
        if (!formData.password) {

            newErrors.password = 'Password is required';

        } else if (
            !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(formData.password)
        ) {

            newErrors.password =
                'Password must contain 8 characters, uppercase, lowercase and a number';
        }

        // Confirm Password
        if (!formData.confirmPassword) {

            newErrors.confirmPassword = 'Please confirm your password';

        } else if (
            formData.password !== formData.confirmPassword
        ) {

            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Register Customer
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {

            setLoading(true);
            setErrors({});

            const customerData = {

                fullName: formData.fullName.trim(),

                email: formData.email.trim().toLowerCase(),

                phone: formData.phone.replace(/\D/g, '').slice(-10),

                dob: formData.dob,

                gender: formData.gender,

                address: formData.address.trim(),

                city: formData.city.trim(),

                state: formData.state.trim(),

                pincode: formData.pincode.trim(),

                occupation: formData.occupation.trim(),

                accountType: formData.accountType,

                balance: Number(formData.initialDeposit),

                password: formData.password

            };

            // Call Spring Boot Registration API
            const response = await axios.post(
                `${API_URL}/register`,
                customerData,
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (
                response.status === 200 ||
                response.status === 201
            ) {

                const registeredCustomer = response.data;

                alert(
                    `Account created successfully!\n\n` +
                    `Account Holder: ${registeredCustomer.fullName}\n` +
                    `Account Number: ${registeredCustomer.accountNumber}`
                );

                // Navigate to login
                navigate('/login');
            }

        } catch (error) {

            console.error('Registration Error:', error);

            if (error.response) {

                console.error('Backend Error:', error.response.data);

                const backendMessage =
                    typeof error.response.data === 'string'
                        ? error.response.data
                        : error.response.data?.message ||
                          error.response.data?.error;

                alert(
                    backendMessage ||
                    'Registration failed. Please check your details.'
                );

            } else if (error.request) {

                alert(
                    'Cannot connect to Spring Boot. Please check whether the backend is running on port 8080.'
                );

            } else {

                alert(error.message || 'Something went wrong.');
            }

        } finally {

            setLoading(false);
        }
    };

    // Maximum DOB for 18+ users
    const maxDate = new Date();

    maxDate.setFullYear(maxDate.getFullYear() - 18);

    const formattedMaxDate =
        maxDate.toISOString().split('T')[0];

    return (

        <div className="register-page">

            {/* Page Header */}
            <section className="inner-hero">

                <div className="container text-center">

                    <span className="hero-label">
                        <i className="bi bi-shield-check me-2"></i>
                        SECUREBANK REGISTRATION
                    </span>

                    <h1 className="mt-3">
                        Open Your Bank Account
                    </h1>

                    <p>
                        Start your banking journey with SecureBank.
                    </p>

                </div>

            </section>

            {/* Registration Form */}
            <section className="auth-section">

                <div className="container">

                    <div className="auth-card mx-auto">

                        <div className="auth-intro text-center">

                            <div className="mb-3">
                                <i className="bi bi-bank2 fs-1"></i>
                            </div>

                            <h2>Create Your Account</h2>

                            <p>
                                Enter your details to open your SecureBank account.
                            </p>

                        </div>

                        <form
                            className="auth-form"
                            onSubmit={handleSubmit}
                            noValidate
                        >

                            {/* Personal Information */}
                            <h5 className="mb-3">
                                <i className="bi bi-person me-2"></i>
                                Personal Information
                            </h5>

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Full Name *
                                    </label>

                                    <input
                                        type="text"
                                        name="fullName"
                                        className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                                        placeholder="Enter full name"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.fullName}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Email Address *
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        placeholder="example@gmail.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.email}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Mobile Number *
                                    </label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                                        placeholder="10-digit mobile number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        maxLength="13"
                                    />

                                    <div className="invalid-feedback">
                                        {errors.phone}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Date of Birth *
                                    </label>

                                    <input
                                        type="date"
                                        name="dob"
                                        className={`form-control ${errors.dob ? 'is-invalid' : ''}`}
                                        value={formData.dob}
                                        onChange={handleChange}
                                        max={formattedMaxDate}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.dob}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Gender *
                                    </label>

                                    <select
                                        name="gender"
                                        className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
                                        value={formData.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="">
                                            Select Gender
                                        </option>

                                        <option value="MALE">
                                            Male
                                        </option>

                                        <option value="FEMALE">
                                            Female
                                        </option>

                                        <option value="OTHER">
                                            Other
                                        </option>

                                    </select>

                                    <div className="invalid-feedback">
                                        {errors.gender}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Occupation *
                                    </label>

                                    <input
                                        type="text"
                                        name="occupation"
                                        className={`form-control ${errors.occupation ? 'is-invalid' : ''}`}
                                        placeholder="Enter occupation"
                                        value={formData.occupation}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.occupation}
                                    </div>

                                </div>

                            </div>

                            <hr />

                            {/* Address Information */}
                            <h5 className="mb-3">
                                <i className="bi bi-geo-alt me-2"></i>
                                Address Information
                            </h5>

                            <div className="mb-3">

                                <label className="form-label">
                                    Full Address *
                                </label>

                                <textarea
                                    name="address"
                                    rows="3"
                                    className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                                    placeholder="House number, street, area..."
                                    value={formData.address}
                                    onChange={handleChange}
                                ></textarea>

                                <div className="invalid-feedback">
                                    {errors.address}
                                </div>

                            </div>

                            <div className="row">

                                <div className="col-md-4 mb-3">

                                    <label className="form-label">
                                        City *
                                    </label>

                                    <input
                                        type="text"
                                        name="city"
                                        className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                                        placeholder="City"
                                        value={formData.city}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.city}
                                    </div>

                                </div>

                                <div className="col-md-4 mb-3">

                                    <label className="form-label">
                                        State *
                                    </label>

                                    <input
                                        type="text"
                                        name="state"
                                        className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                                        placeholder="State"
                                        value={formData.state}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.state}
                                    </div>

                                </div>

                                <div className="col-md-4 mb-3">

                                    <label className="form-label">
                                        PIN Code *
                                    </label>

                                    <input
                                        type="text"
                                        name="pincode"
                                        className={`form-control ${errors.pincode ? 'is-invalid' : ''}`}
                                        placeholder="6-digit PIN"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        maxLength="6"
                                    />

                                    <div className="invalid-feedback">
                                        {errors.pincode}
                                    </div>

                                </div>

                            </div>

                            <hr />

                            {/* Account Information */}
                            <h5 className="mb-3">
                                <i className="bi bi-credit-card me-2"></i>
                                Account Information
                            </h5>

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Account Type *
                                    </label>

                                    <select
                                        name="accountType"
                                        className={`form-select ${errors.accountType ? 'is-invalid' : ''}`}
                                        value={formData.accountType}
                                        onChange={handleChange}
                                    >
                                        <option value="SAVINGS">
                                            Savings Account
                                        </option>

                                        <option value="CURRENT">
                                            Current Account
                                        </option>

                                    </select>

                                    <div className="invalid-feedback">
                                        {errors.accountType}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Initial Deposit (₹)
                                    </label>

                                    <input
                                        type="number"
                                        name="initialDeposit"
                                        className={`form-control ${errors.initialDeposit ? 'is-invalid' : ''}`}
                                        placeholder="Enter amount"
                                        min="0"
                                        step="0.01"
                                        value={formData.initialDeposit}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.initialDeposit}
                                    </div>

                                </div>

                            </div>

                            <hr />

                            {/* Login Information */}
                            <h5 className="mb-3">
                                <i className="bi bi-lock me-2"></i>
                                Create Login Password
                            </h5>

                            <div className="row">

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Password *
                                    </label>

                                    <input
                                        type="password"
                                        name="password"
                                        className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                        placeholder="Create password"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.password}
                                    </div>

                                </div>

                                <div className="col-md-6 mb-3">

                                    <label className="form-label">
                                        Confirm Password *
                                    </label>

                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                        placeholder="Confirm password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                    />

                                    <div className="invalid-feedback">
                                        {errors.confirmPassword}
                                    </div>

                                </div>

                            </div>

                            <p className="small text-secondary">
                                Password must contain at least 8 characters,
                                one uppercase letter, one lowercase letter
                                and one number.
                            </p>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="btn premium-btn w-100 mt-3"
                                disabled={loading}
                            >

                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-shield-check me-2"></i>
                                        Open Bank Account
                                    </>
                                )}

                            </button>

                            <div className="auth-switch text-center mt-4">

                                Already have an account?

                                <Link to="/login" className="ms-2">
                                    Login Here
                                </Link>

                            </div>

                        </form>

                    </div>

                </div>

            </section>

        </div>
    );
}

export default Register;
