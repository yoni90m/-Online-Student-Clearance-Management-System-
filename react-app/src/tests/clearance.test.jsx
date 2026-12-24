import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import StatusBadge from '../components/StatusBadge';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthProvider } from '../context/AuthContext';
import { API_CONFIG, ApiService } from '../services/api';
import { validateDbuId, validateLettersOnlyText, validatePersonName } from '../utils/validation';

describe('DBU Clearance Frontend Unit & Component Tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders StatusBadge variants accurately', () => {
    const { rerender } = render(<StatusBadge status="Pending" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();

    rerender(<StatusBadge status="Approved" />);
    expect(screen.getByText('Approved')).toBeInTheDocument();

    rerender(<StatusBadge status="Rejected" />);
    expect(screen.getByText('Rejected')).toBeInTheDocument();

    rerender(<StatusBadge status="Fully Cleared" />);
    expect(screen.getByText('Fully Cleared')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from ProtectedRoute to /login', () => {
    render(
      <MemoryRouter initialEntries={['/student/dashboard']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <div>Student Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects unauthorized role to its own dashboard and allows matching role', () => {
    localStorage.setItem(
      API_CONFIG.SESSION_KEY,
      JSON.stringify({ role: 'STUDENT', fullName: 'Selamawit Tadesse', identifier: 'DBU1501580' })
    );
    localStorage.setItem(API_CONFIG.TOKEN_KEY, 'test-jwt-token');

    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <Routes>
            <Route path="/student/dashboard" element={<div>Student Home</div>} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <div>Admin Home</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Student Home')).toBeInTheDocument();
  });

  it('loads seeded colleges and academic departments from ApiService', async () => {
    const prevMode = API_CONFIG.USE_LOCAL_DEMO_DATA;
    API_CONFIG.USE_LOCAL_DEMO_DATA = true;
    try {
      const colleges = await ApiService.getColleges();
      const computing = colleges.find((c) => c.name === 'College of Computing');
      expect(computing).toBeDefined();

      const depts = await ApiService.getAcademicDepartments(computing.id);
      expect(depts.some((d) => d.name === 'Software Engineering')).toBe(true);
    } finally {
      API_CONFIG.USE_LOCAL_DEMO_DATA = prevMode;
    }
  });

  it('enforces real DBU ID format, uniqueness, and string-only names', async () => {
    expect(validateDbuId('dbu1501580')).toBeNull();
    expect(validateDbuId('')).toMatch(/required/i);
    expect(validateDbuId('1501580')).toMatch(/DBU/);
    expect(validateDbuId('STU1501580')).toMatch(/DBU/);
    expect(validatePersonName('Abebe Kebede', 'Full Name')).toBeNull();
    expect(validatePersonName('Abebe123', 'Full Name')).toMatch(/letters/i);
    expect(validateLettersOnlyText('Software123', 'Program')).toMatch(/letters/i);
    expect(validateLettersOnlyText('12345', 'Program')).toMatch(/letters/i);

    const prevMode = API_CONFIG.USE_LOCAL_DEMO_DATA;
    API_CONFIG.USE_LOCAL_DEMO_DATA = true;
    try {
      await expect(
        ApiService.createStudent({
          studentId: 'DBU1501580',
          firstName: 'Test',
          lastName: 'Student',
          email: 'unique.student@student.dbu.edu.et',
          phone: '+251 91 222 3344',
          program: 'B.Sc. Software Engineering'
        })
      ).rejects.toThrow(/already registered/i);

      await expect(
        ApiService.createStudent({
          studentId: 'ABC12345',
          firstName: 'Test',
          lastName: 'Student',
          email: 'unique.student2@student.dbu.edu.et',
          phone: '+251 91 222 3344',
          program: 'B.Sc. Software Engineering'
        })
      ).rejects.toThrow(/DBU/);
    } finally {
      API_CONFIG.USE_LOCAL_DEMO_DATA = prevMode;
    }
  });
});
