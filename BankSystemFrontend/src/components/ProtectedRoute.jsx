
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ role }) {

    const savedUser = localStorage.getItem('bankUser');

    // Check whether user is logged in
    if (!savedUser) {
        return <Navigate to="/login" replace />;
    }

    let user;

    try {
        user = JSON.parse(savedUser);
    } catch {
        localStorage.removeItem('bankUser');
        return <Navigate to="/login" replace />;
    }

    // Check user role
    if (role && user.role !== role) {

        if (user.role === 'ADMIN') {
            return <Navigate to="/admin/dashboard" replace />;
        }

        return <Navigate to="/customer/dashboard" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
