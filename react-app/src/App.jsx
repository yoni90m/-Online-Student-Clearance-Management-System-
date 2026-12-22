import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageDepartments from './pages/admin/ManageDepartments';
import ManageOfficers from './pages/admin/ManageOfficers';
import ClearanceRequests from './pages/admin/ClearanceRequests';
import ReportsPage from './pages/admin/ReportsPage';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import SubmitClearance from './pages/student/SubmitClearance';
import ClearanceStatus from './pages/student/ClearanceStatus';
import NotificationsPage from './pages/student/NotificationsPage';
import OfficerDashboard from './pages/department/OfficerDashboard';
import StudentRequests from './pages/department/StudentRequests';
import ApproveClearance from './pages/department/ApproveClearance';
import LentMaterials from './pages/department/LentMaterials';
import ProcessedHistory from './pages/department/ProcessedHistory';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageStudents /></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageDepartments /></ProtectedRoute>} />
        <Route path="/admin/officers" element={<ProtectedRoute allowedRoles={['ADMIN']}><ManageOfficers /></ProtectedRoute>} />
        <Route path="/admin/requests" element={<ProtectedRoute allowedRoles={['ADMIN']}><ClearanceRequests /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['ADMIN']}><ReportsPage /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['ADMIN']}><ProfilePage role="ADMIN" /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['ADMIN']}><SettingsPage role="ADMIN" /></ProtectedRoute>} />

        {/* Protected Student Routes */}
        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentProfile /></ProtectedRoute>} />
        <Route path="/student/request" element={<ProtectedRoute allowedRoles={['STUDENT']}><SubmitClearance /></ProtectedRoute>} />
        <Route path="/student/status" element={<ProtectedRoute allowedRoles={['STUDENT']}><ClearanceStatus /></ProtectedRoute>} />
        <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['STUDENT']}><NotificationsPage /></ProtectedRoute>} />
        <Route path="/student/settings" element={<ProtectedRoute allowedRoles={['STUDENT']}><SettingsPage role="STUDENT" /></ProtectedRoute>} />

        {/* Protected Department Officer Routes */}
        <Route path="/department/dashboard" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><OfficerDashboard /></ProtectedRoute>} />
        <Route path="/department/requests" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><StudentRequests /></ProtectedRoute>} />
        <Route path="/department/approve" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><ApproveClearance /></ProtectedRoute>} />
        <Route path="/department/materials" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><LentMaterials /></ProtectedRoute>} />
        <Route path="/department/history" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><ProcessedHistory /></ProtectedRoute>} />
        <Route path="/department/notifications" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><NotificationsPage role="DEPARTMENT_OFFICER" /></ProtectedRoute>} />
        <Route path="/department/profile" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><ProfilePage role="DEPARTMENT_OFFICER" /></ProtectedRoute>} />
        <Route path="/department/settings" element={<ProtectedRoute allowedRoles={['DEPARTMENT_OFFICER']}><SettingsPage role="DEPARTMENT_OFFICER" /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
