import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_CONFIG } from '../services/api';

function getHomeForRole(role) {
  if (role === 'ADMIN') return '/admin/dashboard';
  if (role === 'DEPARTMENT_OFFICER') return '/department/dashboard';
  if (role === 'STUDENT') return '/student/dashboard';
  return '/login';
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth();
  const location = useLocation();
  const token = localStorage.getItem(API_CONFIG.TOKEN_KEY);

  // Block any unauthenticated access
  if (!user || !token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Block access if user's role is not authorized for this route
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeForRole(user.role)} replace />;
  }

  return children;
}
