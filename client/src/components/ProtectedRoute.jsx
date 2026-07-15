import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import authService from '../services/authService';

/**
 * ProtectedRoute - Role-based access control wrapper
 * 
 * @param {string[]} allowedRoles - Array of roles permitted to access these routes (e.g., ['MANAGER', 'ADMIN'])
 * 
 * Security Model:
 * 1. If not authenticated → redirect to /login
 * 2. If authenticated but role not allowed → redirect to the home dashboard (/)
 * 3. If authenticated and role allowed → render child routes
 */
const ProtectedRoute = ({ allowedRoles = [] }) => {
    const user = authService.getCurrentUser();

    // Check authentication
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Check role-based authorization
    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        // Redirect to the home dashboard (add role-specific portals in your app)
        return <Navigate to="/" replace />;
    }

    // User is authenticated and authorized - render child routes
    return <Outlet />;
};

export default ProtectedRoute;
