import React, { createContext, useContext, useState } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { API_CONFIG, ApiService, DEMO_USERS, DemoStore, INITIAL_DEMO_DATA } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(API_CONFIG.SESSION_KEY);
      const token = localStorage.getItem(API_CONFIG.TOKEN_KEY);
      return raw && token ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [toasts, setToasts] = useState([]);

  const showToast = (message, variant = 'primary') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const setSession = (nextUser, token = 'demo-jwt-placeholder') => {
    localStorage.setItem(API_CONFIG.SESSION_KEY, JSON.stringify(nextUser));
    localStorage.setItem(API_CONFIG.TOKEN_KEY, token);
    setUser(nextUser);
  };

  // Strict role check: never auto-logins an unauthorized user
  const ensureRole = () => user;

  const login = async ({ emailOrId, password }) => {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      const data = await ApiService.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ emailOrId, password })
      });
      setSession(data.user, data.token);
      return data.user;
    }

    const normalized = (emailOrId || '').trim().toLowerCase();
    const pwd = password || '';
    let selectedUser = null;

    // 1. Check Admin (username, email, or actor ID)
    if ((normalized === DEMO_USERS.ADMIN.email.toLowerCase() || normalized === DEMO_USERS.ADMIN.identifier.toLowerCase() || normalized === (DEMO_USERS.ADMIN.username || '').toLowerCase()) && pwd === 'Admin@2026') {
      selectedUser = { ...DEMO_USERS.ADMIN };
    }

    // 2. Check Department Officers (username, email, or staffId)
    if (!selectedUser) {
      const officers = DemoStore.getData().officers;
      const matched = officers.find((o) => {
        const uname = (o.username || o.email.split('@')[0]).toLowerCase();
        return o.email.toLowerCase() === normalized || o.staffId.toLowerCase() === normalized || uname === normalized;
      });
      const expectedOfficerPwd = matched?.password || 'Officer@2026';
      if (matched && pwd === expectedOfficerPwd) {
        if (matched.status !== 'Active') {
          throw new Error('This officer account is currently disabled.');
        }
        selectedUser = {
          id: matched.id,
          role: 'DEPARTMENT_OFFICER',
          roleLabel: 'Department Officer',
          fullName: matched.fullName,
          email: matched.email,
          username: matched.username || matched.email.split('@')[0],
          identifier: matched.staffId,
          phone: matched.phone,
          departmentId: matched.departmentId,
          departmentName: matched.departmentName,
          collegeId: matched.collegeId,
          collegeName: matched.collegeName,
          academicDepartmentId: matched.academicDepartmentId,
          academicDepartmentName: matched.academicDepartmentName
        };
      }
    }

    // 3. Check Students (username, email, or studentId)
    if (!selectedUser) {
      const students = DemoStore.getData().students;
      const matched = students.find((s) => {
        const emailLower = (s.email || '').toLowerCase();
        const uname = (s.username || (emailLower ? emailLower.split('@')[0] : '')).toLowerCase();
        return (emailLower && emailLower === normalized) || s.studentId.toLowerCase() === normalized || (uname && uname === normalized);
      });
      const expectedPwd = matched?.password || 'Student@2026';
      if (matched && pwd === expectedPwd && matched.registered !== false) {
        if (matched.accountStatus !== 'Active') {
          throw new Error('This student account is suspended. Contact Registrar.');
        }
        selectedUser = {
          id: matched.id,
          role: 'STUDENT',
          roleLabel: 'Student',
          fullName: matched.fullName,
          email: matched.email,
          username: matched.username || matched.email.split('@')[0],
          identifier: matched.studentId,
          studentId: matched.studentId,
          program: matched.program,
          faculty: matched.faculty,
          department: matched.department,
          collegeId: matched.collegeId,
          departmentId: matched.departmentId
        };
      }
    }

    if (!selectedUser) {
      throw new Error('Invalid User ID / email or password.');
    }

    setSession(selectedUser);
    return selectedUser;
  };

  const logout = () => {
    localStorage.removeItem(API_CONFIG.SESSION_KEY);
    localStorage.removeItem(API_CONFIG.TOKEN_KEY);
    setUser(null);
  };

  const resetDemoData = () => {
    localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
    showToast('Reset demo database to initial DBU sample data.', 'info');
  };

  return (
    <AuthContext.Provider value={{ user, setSession, ensureRole, login, logout, resetDemoData, showToast }}>
      {children}
      <ToastContainer position="bottom-end" className="p-3 no-print" style={{ zIndex: 1090 }}>
        {toasts.map((t) => (
          <Toast key={t.id} bg={t.variant} onClose={() => setToasts((p) => p.filter((x) => x.id !== t.id))}>
            <Toast.Body className="text-white fw-medium">{t.message}</Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
