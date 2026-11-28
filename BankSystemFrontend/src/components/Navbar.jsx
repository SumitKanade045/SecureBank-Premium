
import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

function Navbar() {

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const [user, setUser] = useState(null);

    useEffect(() => {

        const loadUser = () => {

            const savedUser = localStorage.getItem('bankUser');

            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch (error) {
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        };

        loadUser();

        window.addEventListener('storage', loadUser);
        window.addEventListener('authChanged', loadUser);

        return () => {
            window.removeEventListener('storage', loadUser);
            window.removeEventListener('authChanged', loadUser);
        };

    }, []);

    const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

    const dashboardPath = isAdmin
        ? '/admin/dashboard'
        : '/customer/dashboard';

    const handleLogout = () => {

        localStorage.removeItem('bankUser');

        setUser(null);

        window.dispatchEvent(new Event('authChanged'));

        navigate(isAdmin ? '/admin/login' : '/login');

    };

    const navLinkClass = ({ isActive }) =>
        `bank-nav-link ${isActive ? 'active' : ''}`;

    return (

        <nav className="navbar navbar-expand-xl bank-navbar sticky-top">

            <div className="container">

                {/* BRAND */}
                <Link className="navbar-brand bank-brand" to="/">

                    <span className="brand-icon">
                        <i className="bi bi-bank2"></i>
                    </span>

                    <span>
                        Secure<span className="brand-highlight">Bank</span>
                        <small>PREMIUM BANKING</small>
                    </span>

                </Link>

                {/* MOBILE TOGGLE */}
                <button
                    className="navbar-toggler bank-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#bankNavbar"
                    aria-controls="bankNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <i className="bi bi-list"></i>
                </button>

                {/* NAVIGATION */}
                <div
                    className="collapse navbar-collapse"
                    id="bankNavbar"
                >

                    <ul className="navbar-nav mx-auto bank-nav-links">

                        <li className="nav-item">
                            <NavLink
                                to="/"
                                end
                                className={navLinkClass}
                            >
                                Home
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink
                                to="/about"
                                className={navLinkClass}
                            >
                                About
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink
                                to="/contact"
                                className={navLinkClass}
                            >
                                Contact
                            </NavLink>
                        </li>

                        {user && (
                            <li className="nav-item">
                                <NavLink
                                    to={dashboardPath}
                                    className={navLinkClass}
                                >
                                    Dashboard
                                </NavLink>
                            </li>
                        )}

                    </ul>

                    {/* RIGHT SIDE */}
                    <div className="bank-nav-actions">

                        {/* THEME BUTTON */}
                        <button
                            type="button"
                            className="bank-theme-btn"
                            onClick={toggleTheme}
                            title="Change theme"
                        >
                            <i
                                className={`bi ${
                                    theme === 'dark'
                                        ? 'bi-sun-fill'
                                        : 'bi-moon-stars-fill'
                                }`}
                            ></i>

                            <span>
                                {theme === 'dark' ? 'Light' : 'Dark'}
                            </span>
                        </button>

                        {/* LOGGED OUT */}
                        {!user ? (

                            <>

                                <Link
                                    to="/login"
                                    className="bank-customer-login"
                                >
                                    <i className="bi bi-person-circle"></i>
                                    Customer Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="bank-customer-login"
                                >
                                    <i className="bi bi-person-plus-fill"></i>
                                    Open Account
                                </Link>

                                <Link
                                    to="/admin/login"
                                    className="bank-customer-login"
                                >
                                    <i className="bi bi-shield-lock"></i>
                                    Login as Admin
                                </Link>

                            </>

                        ) : (

                            <>

                                {/* USER INFORMATION */}
                                <div className="bank-user-info">

                                    <span className="bank-user-icon">
                                        <i className="bi bi-person-fill"></i>
                                    </span>

                                    <div>
                                        <small>
                                            {isAdmin
                                                ? 'Administrator'
                                                : 'Welcome back'}
                                        </small>

                                        <strong>
                                            {user.fullName ||
                                                user.username ||
                                                'User'}
                                        </strong>
                                    </div>

                                </div>

                                {/* LOGOUT */}
                                <button
                                    type="button"
                                    className="bank-logout-btn"
                                    onClick={handleLogout}
                                >
                                    <i className="bi bi-box-arrow-right"></i>
                                    Logout
                                </button>

                            </>

                        )}

                    </div>

                </div>

            </div>

        </nav>

    );
}

export default Navbar;
