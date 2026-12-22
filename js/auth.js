/**
 * auth.js
 * ---------------------------------------------------------------------------
 * Role-based authentication & session helper for Admin, Student, and Department Officer.
 * Configured for Debre Berhan University (DBU) & ready for Java JWT / Spring Security.
 */

const DEMO_USERS = {
  ADMIN: {
    id: 1,
    role: 'ADMIN',
    roleLabel: 'Administrator',
    fullName: 'Dr. Mulugeta Bekele',
    email: 'admin@dbu.edu.et',
    identifier: 'DBU-ADM-001',
    departmentName: 'DBU ICT & Registrar Office'
  },
  STUDENT: {
    id: 1,
    role: 'STUDENT',
    roleLabel: 'Student',
    fullName: 'Selamawit Tadesse',
    email: 'selamawit.tadesse@student.dbu.edu.et',
    identifier: 'DBU-1504-22',
    studentId: 'DBU-1504-22',
    program: 'B.Sc. Software Engineering',
    faculty: 'College of Computing'
  },
  DEPARTMENT_OFFICER: {
    id: 104,
    role: 'DEPARTMENT_OFFICER',
    roleLabel: 'Department Officer',
    fullName: 'Yohannes Alemu',
    email: 'officer.dormitory@dbu.edu.et',
    identifier: 'DBU-OFF-DRM04',
    departmentId: 4,
    departmentName: 'Student Dormitory & Housing'
  }
};

const AuthService = {
  getCurrentUser() {
    const raw = localStorage.getItem(API_CONFIG.SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  setSession(user, token = 'demo-jwt-placeholder') {
    localStorage.setItem(API_CONFIG.SESSION_KEY, JSON.stringify(user));
    localStorage.setItem(API_CONFIG.TOKEN_KEY, token);
  },

  logout(basePath = '../../') {
    localStorage.removeItem(API_CONFIG.SESSION_KEY);
    localStorage.removeItem(API_CONFIG.TOKEN_KEY);
    window.location.href = `${basePath}pages/auth/login.html`;
  },

  async login({ emailOrId, password, role }) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      const data = await ApiService.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ emailOrId, password, role })
      });
      this.setSession(data.user, data.token);
      return data.user;
    }

    const normalized = (emailOrId || '').trim().toLowerCase();
    let selectedUser = null;

    if (role === 'ADMIN' || normalized.includes('admin')) {
      selectedUser = { ...DEMO_USERS.ADMIN };
    } else if (role === 'DEPARTMENT_OFFICER' || normalized.includes('officer') || normalized.startsWith('dbu-off-')) {
      const officers = DemoStore.getData().officers;
      const matchedOfficer = officers.find(
        (o) => o.email.toLowerCase() === normalized || o.staffId.toLowerCase() === normalized
      );
      selectedUser = matchedOfficer
        ? {
            id: matchedOfficer.id,
            role: 'DEPARTMENT_OFFICER',
            roleLabel: 'Department Officer',
            fullName: matchedOfficer.fullName,
            email: matchedOfficer.email,
            identifier: matchedOfficer.staffId,
            departmentId: matchedOfficer.departmentId,
            departmentName: matchedOfficer.departmentName
          }
        : { ...DEMO_USERS.DEPARTMENT_OFFICER };
    } else {
      const students = DemoStore.getData().students;
      const matchedStudent = students.find(
        (s) => s.email.toLowerCase() === normalized || s.studentId.toLowerCase() === normalized
      );
      selectedUser = matchedStudent
        ? {
            id: matchedStudent.id,
            role: 'STUDENT',
            roleLabel: 'Student',
            fullName: matchedStudent.fullName,
            email: matchedStudent.email,
            identifier: matchedStudent.studentId,
            studentId: matchedStudent.studentId,
            program: matchedStudent.program,
            faculty: matchedStudent.faculty
          }
        : { ...DEMO_USERS.STUDENT };
    }

    this.setSession(selectedUser);
    return selectedUser;
  },

  async registerStudent(formData) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return ApiService.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
    }

    return ApiService.createStudent({
      studentId: formData.studentId,
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      faculty: formData.faculty,
      program: formData.program,
      academicYear: formData.academicYear,
      graduationClass: formData.graduationClass || '2026',
      address: formData.address || 'DBU University Dormitory',
      emergencyContact: formData.emergencyContact || 'Pending Update'
    });
  },

  getDashboardPath(role, basePath = '../../') {
    switch (role) {
      case 'ADMIN':
        return `${basePath}pages/admin/dashboard.html`;
      case 'DEPARTMENT_OFFICER':
        return `${basePath}pages/department/dashboard.html`;
      default:
        return `${basePath}pages/student/dashboard.html`;
    }
  },

  requireRole(expectedRole, basePath = '../../') {
    const user = this.getCurrentUser();
    const token = localStorage.getItem(API_CONFIG.TOKEN_KEY);
    if (!user || !token) {
      window.location.href = `${basePath}pages/auth/login.html`;
      return null;
    }
    if (expectedRole && user.role !== expectedRole) {
      window.location.href = this.getDashboardPath(user.role, basePath);
      return null;
    }
    return user;
  }
};
