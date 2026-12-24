import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import ClearanceStatus from '../pages/student/ClearanceStatus';
import LoginPage from '../pages/auth/LoginPage';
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

      // Unissued student ID cannot self-register
      const unissued = await ApiService.verifyIssuedStudentId('DBU199999');
      expect(unissued.eligible).toBe(false);
      await expect(
        ApiService.registerStudent({
          studentId: 'DBU199999',
          firstName: 'Unknown',
          lastName: 'Person',
          email: 'unknown@student.dbu.edu.et',
          phone: '+251 91 222 3344',
          program: 'B.Sc. Software Engineering'
        })
      ).rejects.toThrow(/not been issued/i);

      // Admin issues ID -> student with matching name can self-register
      await ApiService.createStudent({
        studentId: 'DBU190123',
        firstName: 'Dawit',
        lastName: 'Bekele',
        email: 'dawit.bekele@student.dbu.edu.et',
        phone: '+251 91 333 4455',
        program: 'B.Sc. Computer Science'
      });
      const verified = await ApiService.verifyIssuedStudentId('DBU190123');
      expect(verified.eligible).toBe(true);
      const registered = await ApiService.registerStudent({
        studentId: 'DBU190123',
        firstName: 'Dawit',
        lastName: 'Bekele',
        email: 'dawit.bekele@student.dbu.edu.et',
        phone: '+251 91 333 4455',
        program: 'B.Sc. Computer Science',
        username: 'dawit.bekele'
      });
      expect(registered.registered).toBe(true);

      // Admin issues ID only (no name/email pre-filled) -> student fills in name & info during registration
      await ApiService.createStudent({ studentId: 'DBU190555' });
      const verifiedIdOnly = await ApiService.verifyIssuedStudentId('DBU190555');
      expect(verifiedIdOnly.eligible).toBe(true);
      const completedIdOnly = await ApiService.registerStudent({
        studentId: 'DBU190555',
        firstName: 'Hanna',
        lastName: 'Tesfaye',
        email: 'hanna.tesfaye@student.dbu.edu.et',
        phone: '+251 91 444 5566',
        program: 'B.Sc. Software Engineering',
        username: 'hanna.tesfaye'
      });
      expect(completedIdOnly.registered).toBe(true);
      expect(completedIdOnly.fullName).toBe('Hanna Tesfaye');
    } finally {
      API_CONFIG.USE_LOCAL_DEMO_DATA = prevMode;
    }
  });

  it('locks certificate download until all department approvals are completed', async () => {
    const prevMode = API_CONFIG.USE_LOCAL_DEMO_DATA;
    API_CONFIG.USE_LOCAL_DEMO_DATA = true;
    try {
      const pendingReq = await ApiService.getStudentClearance('DBU1501580');
      expect(pendingReq).toBeTruthy();
      expect(pendingReq.overallStatus).not.toBe('Fully Cleared');

      await expect(ApiService.getClearanceCertificate(pendingReq.id)).rejects.toThrow(/all required departments/i);

      localStorage.setItem(
        API_CONFIG.SESSION_KEY,
        JSON.stringify({ role: 'STUDENT', fullName: 'Selamawit Tadesse', identifier: 'DBU1501580', studentId: 'DBU1501580' })
      );
      localStorage.setItem(API_CONFIG.TOKEN_KEY, 'test-jwt-token');

      render(
        <MemoryRouter initialEntries={['/student/status']}>
          <AuthProvider>
            <ClearanceStatus />
          </AuthProvider>
        </MemoryRouter>
      );

      const lockedBtn = await screen.findByRole('button', { name: /Certificate Locked/i });
      expect(lockedBtn).toBeDisabled();
      expect(screen.queryByRole('button', { name: /Sample Fully Cleared Certificate/i })).not.toBeInTheDocument();

      const clearedReq = await ApiService.getStudentClearance('DBU1501581');
      expect(clearedReq).toBeTruthy();
      expect(clearedReq.overallStatus).toBe('Fully Cleared');
      const cert = await ApiService.getClearanceCertificate(clearedReq.id);
      expect(cert.certificateNo).toBe(clearedReq.certificateNo);
    } finally {
      API_CONFIG.USE_LOCAL_DEMO_DATA = prevMode;
    }
  });

  it('renders login form without quick sign-in buttons', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.queryByText(/Quick Sign In/i)).not.toBeInTheDocument();
  });

  it('saves assigned officer username and custom password for login', async () => {
    const prevMode = API_CONFIG.USE_LOCAL_DEMO_DATA;
    API_CONFIG.USE_LOCAL_DEMO_DATA = true;
    try {
      const saved = await ApiService.saveOfficer({
        staffId: 'DBU2509999',
        username: 'officer.testing',
        password: 'CustomPass@99',
        fullName: 'Tesfaye Alemu',
        email: 'tesfaye.alemu@dbu.edu.et',
        phone: '+251 91 555 7788',
        departmentId: 1,
        departmentName: 'DBU Main Library',
        status: 'Active'
      });
      expect(saved.username).toBe('officer.testing');
      expect(saved.password).toBe('CustomPass@99');
    } finally {
      API_CONFIG.USE_LOCAL_DEMO_DATA = prevMode;
    }
  });
});
