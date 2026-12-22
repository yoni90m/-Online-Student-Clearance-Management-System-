/**
 * api.js
 * ---------------------------------------------------------------------------
 * Centralized REST API client & Frontend Demo Data Store for Debre Berhan University.
 *
 * Java + Supabase PostgreSQL Backend Integration Guide:
 * 1. Deploy your Java (Spring Boot) REST API on port 8080 (or update BASE_URL).
 * 2. Set API_CONFIG.USE_LOCAL_DEMO_DATA = false.
 * 3. Every ApiService method below maps 1-to-1 to REST endpoints under /api/v1/*.
 */

const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/api/v1',
  USE_LOCAL_DEMO_DATA: true, // Toggle to false once Java REST API + Supabase PostgreSQL backend is live
  STORAGE_KEY: 'dbu_clear_demo_db_v2',
  TOKEN_KEY: 'dbu_clear_jwt_token',
  SESSION_KEY: 'dbu_clear_active_user'
};

/**
 * Initial realistic Debre Berhan University (DBU) sample data for frontend demonstration.
 */
const INITIAL_DEMO_DATA = {
  departments: [
    {
      id: 1,
      code: 'LIB',
      name: 'DBU Main Library',
      headName: 'W/ro Tigist Bekele',
      email: 'library@dbu.edu.et',
      location: 'Main Knowledge Center, Ground Floor',
      required: true,
      active: true,
      description: 'Verifies return of borrowed textbooks, thesis copies, and overdue library fines.'
    },
    {
      id: 2,
      code: 'FIN',
      name: 'Finance & Student Billing',
      headName: 'Ato Dawit Mekonnen',
      email: 'finance@dbu.edu.et',
      location: 'Administration Building, Room 104',
      required: true,
      active: true,
      description: 'Confirms settlement of cost-sharing agreements, tuition, and lab breakage fees.'
    },
    {
      id: 3,
      code: 'REG',
      name: 'Office of the Registrar',
      headName: 'Dr. Tilahun Worku',
      email: 'registrar@dbu.edu.et',
      location: 'Main Registrar Complex, Window 3',
      required: true,
      active: true,
      description: 'Audits academic records, senior essay/thesis submission, and credit completion.'
    },
    {
      id: 4,
      code: 'DRM',
      name: 'Student Dormitory & Housing',
      headName: 'Ato Yohannes Alemu',
      email: 'dormitory@dbu.edu.et',
      location: 'Student Dormitory Block A, Warden Office',
      required: true,
      active: true,
      description: 'Verifies dorm room key handover, mattress/locker inventory, and room condition.'
    },
    {
      id: 5,
      code: 'ICT',
      name: 'ICT Directorate & University ID',
      headName: 'Eng. Hanna Girma',
      email: 'ict@dbu.edu.et',
      location: 'DBU ICT Center, Level 2',
      required: true,
      active: true,
      description: 'Deactivates student smart ID cards and verifies loaned lab/network equipment.'
    },
    {
      id: 6,
      code: 'CAF',
      name: 'Student Cafeteria & Services',
      headName: 'W/ro Mekdes Hailu',
      email: 'studentservices@dbu.edu.et',
      location: 'Student Dining & Union Complex, Room 12',
      required: true,
      active: true,
      description: 'Clears meal card accounts, sports gear loans, and student union property.'
    }
  ],

  officers: [
    {
      id: 101,
      staffId: 'DBU-OFF-LIB01',
      fullName: 'Tigist Bekele',
      email: 'officer.library@dbu.edu.et',
      departmentId: 1,
      departmentName: 'DBU Main Library',
      role: 'DEPARTMENT_OFFICER',
      status: 'Active',
      phone: '+251 11 681 5401'
    },
    {
      id: 102,
      staffId: 'DBU-OFF-FIN02',
      fullName: 'Dawit Mekonnen',
      email: 'officer.finance@dbu.edu.et',
      departmentId: 2,
      departmentName: 'Finance & Student Billing',
      role: 'DEPARTMENT_OFFICER',
      status: 'Active',
      phone: '+251 11 681 5402'
    },
    {
      id: 103,
      staffId: 'DBU-OFF-REG03',
      fullName: 'Dr. Tilahun Worku',
      email: 'officer.registrar@dbu.edu.et',
      departmentId: 3,
      departmentName: 'Office of the Registrar',
      role: 'DEPARTMENT_OFFICER',
      status: 'Active',
      phone: '+251 11 681 5403'
    },
    {
      id: 104,
      staffId: 'DBU-OFF-DRM04',
      fullName: 'Yohannes Alemu',
      email: 'officer.dormitory@dbu.edu.et',
      departmentId: 4,
      departmentName: 'Student Dormitory & Housing',
      role: 'DEPARTMENT_OFFICER',
      status: 'Active',
      phone: '+251 11 681 5404'
    },
    {
      id: 105,
      staffId: 'DBU-OFF-ICT05',
      fullName: 'Hanna Girma',
      email: 'officer.ict@dbu.edu.et',
      departmentId: 5,
      departmentName: 'ICT Directorate & University ID',
      role: 'DEPARTMENT_OFFICER',
      status: 'Active',
      phone: '+251 11 681 5405'
    },
    {
      id: 106,
      staffId: 'DBU-OFF-CAF06',
      fullName: 'Mekdes Hailu',
      email: 'officer.cafeteria@dbu.edu.et',
      departmentId: 6,
      departmentName: 'Student Cafeteria & Services',
      role: 'DEPARTMENT_OFFICER',
      status: 'Inactive',
      phone: '+251 11 681 5406'
    }
  ],

  students: [
    {
      id: 1,
      studentId: 'DBU-1504-22',
      fullName: 'Selamawit Tadesse',
      email: 'selamawit.tadesse@student.dbu.edu.et',
      phone: '+251 91 234 5678',
      faculty: 'College of Computing',
      program: 'B.Sc. Software Engineering',
      academicYear: 'Year 4 (Graduating)',
      graduationClass: '2026',
      address: 'DBU Main University, Block 14 Room 208',
      emergencyContact: 'Tadesse Kebede (+251 91 112 3344)',
      accountStatus: 'Active',
      createdAt: '2022-10-05'
    },
    {
      id: 2,
      studentId: 'DBU-1501-92',
      fullName: 'Abebe Kebede',
      email: 'abebe.kebede@student.dbu.edu.et',
      phone: '+251 92 442 1934',
      faculty: 'College of Business & Economics',
      program: 'B.A. Accounting & Finance',
      academicYear: 'Year 4 (Graduating)',
      graduationClass: '2026',
      address: 'Debre Berhan, Kebele 04',
      emergencyContact: 'Almaz Kebede (+251 91 442 0011)',
      accountStatus: 'Active',
      createdAt: '2022-10-03'
    },
    {
      id: 3,
      studentId: 'DBU-1607-55',
      fullName: 'Biniyam Tesfaye',
      email: 'biniyam.tesfaye@student.dbu.edu.et',
      phone: '+251 93 731 5520',
      faculty: 'College of Health Science',
      program: 'B.Sc. Public Health',
      academicYear: 'Year 3',
      graduationClass: '2027',
      address: 'DBU University Dormitory, Block 08',
      emergencyContact: 'Tesfaye Lemma (+251 91 731 1188)',
      accountStatus: 'Active',
      createdAt: '2023-10-10'
    },
    {
      id: 4,
      studentId: 'DBU-1506-31',
      fullName: 'Bereket Assefa',
      email: 'bereket.assefa@student.dbu.edu.et',
      phone: '+251 91 619 3302',
      faculty: 'College of Engineering',
      program: 'B.Sc. Civil Engineering',
      academicYear: 'Year 5 (Graduating)',
      graduationClass: '2026',
      address: 'DBU Main University, Block 03 Room 112',
      emergencyContact: 'Mulu Assefa (+251 91 619 7741)',
      accountStatus: 'Active',
      createdAt: '2021-10-07'
    },
    {
      id: 5,
      studentId: 'DBU-1508-84',
      fullName: 'Rahel Desta',
      email: 'rahel.desta@student.dbu.edu.et',
      phone: '+251 94 390 7122',
      faculty: 'College of Social Science & Humanities',
      program: 'B.A. Civics & Ethical Studies',
      academicYear: 'Year 4 (Graduating)',
      graduationClass: '2026',
      address: 'Debre Berhan, Kebele 07',
      emergencyContact: 'Desta Bekele (+251 91 390 1122)',
      accountStatus: 'Active',
      createdAt: '2022-10-04'
    },
    {
      id: 6,
      studentId: 'DBU-1703-11',
      fullName: 'Elias Solomon',
      email: 'elias.solomon@student.dbu.edu.et',
      phone: '+251 91 504 6620',
      faculty: 'College of Computing',
      program: 'B.Sc. Computer Science',
      academicYear: 'Year 2',
      graduationClass: '2028',
      address: 'DBU Dormitory Block 11',
      emergencyContact: 'Solomon Haile (+251 91 504 8899)',
      accountStatus: 'Suspended',
      createdAt: '2024-10-08'
    }
  ],

  clearanceRequests: [
    {
      id: 5001,
      referenceNo: 'CLR-2026-5001',
      studentId: 'DBU-1504-22',
      studentName: 'Selamawit Tadesse',
      program: 'B.Sc. Software Engineering',
      faculty: 'College of Computing',
      reason: 'Graduation Clearance',
      academicSession: '2025/2026',
      submittedAt: '2026-11-24 09:15',
      notes: 'Final year software project bound copy submitted and library textbooks returned.',
      overallStatus: 'Pending',
      departmentReviews: [
        {
          departmentId: 1,
          departmentName: 'DBU Main Library',
          status: 'Approved',
          officerName: 'Tigist Bekele',
          reviewedAt: '2026-11-25 11:20',
          comment: 'All 4 borrowed reference books returned in good condition. Zero overdue fines.'
        },
        {
          departmentId: 2,
          departmentName: 'Finance & Student Billing',
          status: 'Approved',
          officerName: 'Dawit Mekonnen',
          reviewedAt: '2026-11-26 14:05',
          comment: 'Cost-sharing form and graduation fee receipt verified.'
        },
        {
          departmentId: 3,
          departmentName: 'Office of the Registrar',
          status: 'Pending',
          officerName: 'Dr. Tilahun Worku',
          reviewedAt: null,
          comment: 'Final transcript audit in progress.'
        },
        {
          departmentId: 4,
          departmentName: 'Student Dormitory & Housing',
          status: 'Rejected',
          officerName: 'Yohannes Alemu',
          reviewedAt: '2026-11-27 10:40',
          comment: 'Block 14 Room 208 locker padlock and spare key have not been handed over to the proctor.'
        },
        {
          departmentId: 5,
          departmentName: 'ICT Directorate & University ID',
          status: 'Approved',
          officerName: 'Hanna Girma',
          reviewedAt: '2026-11-26 16:30',
          comment: 'DBU university ID card verified and network account queued for alumni closure.'
        },
        {
          departmentId: 6,
          departmentName: 'Student Cafeteria & Services',
          status: 'Pending',
          officerName: 'Mekdes Hailu',
          reviewedAt: null,
          comment: 'Awaiting meal card deactivation sign-off.'
        }
      ]
    },
    {
      id: 5002,
      referenceNo: 'CLR-2026-5002',
      studentId: 'DBU-1501-92',
      studentName: 'Abebe Kebede',
      program: 'B.A. Accounting & Finance',
      faculty: 'College of Business & Economics',
      reason: 'Graduation Clearance',
      academicSession: '2025/2026',
      submittedAt: '2026-11-18 10:00',
      notes: 'Non-boarding student; cost-sharing and library obligations settled.',
      overallStatus: 'Fully Cleared',
      certificateNo: 'DBU-CERT-2026-1501',
      departmentReviews: [
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Approved', officerName: 'Tigist Bekele', reviewedAt: '2026-11-19 09:10', comment: 'No pending loans.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Approved', officerName: 'Dawit Mekonnen', reviewedAt: '2026-11-19 15:40', comment: 'Cost-sharing verified.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Approved', officerName: 'Dr. Tilahun Worku', reviewedAt: '2026-11-20 11:00', comment: 'All academic credits verified.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-20 13:20', comment: 'Non-dormitory status confirmed.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Approved', officerName: 'Hanna Girma', reviewedAt: '2026-11-21 10:15', comment: 'ID card cleared.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-21 16:00', comment: 'Cleared.' }
      ]
    },
    {
      id: 5003,
      referenceNo: 'CLR-2026-5003',
      studentId: 'DBU-1607-55',
      studentName: 'Biniyam Tesfaye',
      program: 'B.Sc. Public Health',
      faculty: 'College of Health Science',
      reason: 'University Transfer',
      academicSession: '2025/2026',
      submittedAt: '2026-11-28 13:45',
      notes: 'Requesting academic transfer to Addis Ababa clinical attachment program.',
      overallStatus: 'Pending',
      departmentReviews: [
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Pending', officerName: 'Tigist Bekele', reviewedAt: null, comment: 'Awaiting review.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Approved', officerName: 'Dawit Mekonnen', reviewedAt: '2026-11-29 09:30', comment: 'Transfer billing cleared.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Pending', officerName: 'Dr. Tilahun Worku', reviewedAt: null, comment: 'Preparing official transcript.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-29 14:15', comment: 'Block 08 room inspected and key returned.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Pending', officerName: 'Hanna Girma', reviewedAt: null, comment: 'Awaiting review.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-29 16:00', comment: 'Meal card surrendered.' }
      ]
    },
    {
      id: 5004,
      referenceNo: 'CLR-2026-5004',
      studentId: 'DBU-1506-31',
      studentName: 'Bereket Assefa',
      program: 'B.Sc. Civil Engineering',
      faculty: 'College of Engineering',
      reason: 'Graduation Clearance',
      academicSession: '2025/2026',
      submittedAt: '2026-11-25 15:20',
      notes: 'Surveying equipment returned to civil engineering lab store.',
      overallStatus: 'Pending',
      departmentReviews: [
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Rejected', officerName: 'Tigist Bekele', reviewedAt: '2026-11-26 10:12', comment: 'Overdue fine of 150 ETB for Structural Design Handbook.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Pending', officerName: 'Dawit Mekonnen', reviewedAt: null, comment: 'Pending library fine receipt.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Approved', officerName: 'Dr. Tilahun Worku', reviewedAt: '2026-11-27 09:05', comment: '5-year engineering credit audit passed.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-27 11:45', comment: 'Block 03 key returned.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Approved', officerName: 'Hanna Girma', reviewedAt: '2026-11-27 12:30', comment: 'Cleared.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-28 08:50', comment: 'Cleared.' }
      ]
    },
    {
      id: 5005,
      referenceNo: 'CLR-2026-5005',
      studentId: 'DBU-1508-84',
      studentName: 'Rahel Desta',
      program: 'B.A. Civics & Ethical Studies',
      faculty: 'College of Social Science & Humanities',
      reason: 'Graduation Clearance',
      academicSession: '2025/2026',
      submittedAt: '2026-11-20 08:40',
      notes: 'All university obligations completed.',
      overallStatus: 'Fully Cleared',
      certificateNo: 'DBU-CERT-2026-1508',
      departmentReviews: [
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Approved', officerName: 'Tigist Bekele', reviewedAt: '2026-11-21 09:10', comment: 'Cleared.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Approved', officerName: 'Dawit Mekonnen', reviewedAt: '2026-11-21 10:30', comment: 'Cleared.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Approved', officerName: 'Dr. Tilahun Worku', reviewedAt: '2026-11-21 14:20', comment: 'Cleared.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-22 10:00', comment: 'Cleared.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Approved', officerName: 'Hanna Girma', reviewedAt: '2026-11-22 11:10', comment: 'Cleared.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-22 15:00', comment: 'Cleared.' }
      ]
    }
  ],

  notifications: [
    {
      id: 901,
      studentId: 'DBU-1504-22',
      title: 'Student Dormitory & Housing Rejected Your Step',
      message: 'Block 14 Room 208 locker padlock and spare key have not been handed over to the proctor. Please return and resubmit.',
      type: 'Rejected',
      createdAt: '2026-11-27 10:40',
      read: false
    },
    {
      id: 902,
      studentId: 'DBU-1504-22',
      title: 'ICT Directorate & University ID Approved',
      message: 'Eng. Hanna Girma approved your ICT clearance step. DBU university ID card verified.',
      type: 'Approved',
      createdAt: '2026-11-26 16:30',
      read: false
    },
    {
      id: 903,
      studentId: 'DBU-1504-22',
      title: 'Finance & Student Billing Approved',
      message: 'Your cost-sharing form and graduation fee receipt have been verified.',
      type: 'Approved',
      createdAt: '2026-11-26 14:05',
      read: true
    },
    {
      id: 904,
      studentId: 'DBU-1504-22',
      title: 'DBU Main Library Approved',
      message: 'All 4 borrowed reference books returned in good condition.',
      type: 'Approved',
      createdAt: '2026-11-25 11:20',
      read: true
    }
  ],

  activities: [
    { id: 1, actor: 'Yohannes Alemu (Dormitory)', action: 'Rejected clearance step for Selamawit Tadesse (DBU-1504-22)', status: 'Rejected', time: '2026-11-27 10:40' },
    { id: 2, actor: 'Hanna Girma (ICT Directorate)', action: 'Approved clearance step for Bereket Assefa (DBU-1506-31)', status: 'Approved', time: '2026-11-27 12:30' },
    { id: 3, actor: 'Biniyam Tesfaye (Student)', action: 'Submitted University Transfer clearance request CLR-2026-5003', status: 'Pending', time: '2026-11-28 13:45' },
    { id: 4, actor: 'Tigist Bekele (DBU Library)', action: 'Rejected clearance step for Bereket Assefa (150 ETB overdue fine)', status: 'Rejected', time: '2026-11-26 10:12' },
    { id: 5, actor: 'DBU Registrar System', action: 'Issued Final Certificate DBU-CERT-2026-1508 to Rahel Desta', status: 'Fully Cleared', time: '2026-11-22 15:05' }
  ]
};

/**
 * LocalStorage-backed Demo Store (for frontend demonstration only).
 */
const DemoStore = {
  getData() {
    const raw = localStorage.getItem(API_CONFIG.STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
      return JSON.parse(JSON.stringify(INITIAL_DEMO_DATA));
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
      return JSON.parse(JSON.stringify(INITIAL_DEMO_DATA));
    }
  },

  saveData(data) {
    localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(data));
  },

  reset() {
    localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
    return this.getData();
  }
};

/**
 * Computes overall clearance status from department review items.
 */
function computeOverallClearanceStatus(reviews = []) {
  if (!reviews.length) return 'Pending';
  const allApproved = reviews.every((r) => r.status === 'Approved');
  if (allApproved) return 'Fully Cleared';
  const hasRejected = reviews.some((r) => r.status === 'Rejected');
  if (hasRejected) return 'Rejected';
  return 'Pending';
}

/**
 * REST API Service Layer
 * Automatically targets Java REST endpoints when USE_LOCAL_DEMO_DATA is false.
 */
const ApiService = {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem(API_CONFIG.TOKEN_KEY);
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.message || `API Error (${response.status})`);
    }
    return response.status === 204 ? null : response.json();
  },

  async getStudents() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/students');
    return DemoStore.getData().students;
  },

  async createStudent(student) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/students', { method: 'POST', body: JSON.stringify(student) });
    }
    const db = DemoStore.getData();
    const newStudent = {
      ...student,
      id: Date.now(),
      accountStatus: student.accountStatus || 'Active',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    db.students.unshift(newStudent);
    db.activities.unshift({
      id: Date.now(),
      actor: 'DBU Administrator',
      action: `Registered student ${newStudent.fullName} (${newStudent.studentId})`,
      status: 'Approved',
      time: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
    DemoStore.saveData(db);
    return newStudent;
  },

  async updateStudent(id, updates) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
    }
    const db = DemoStore.getData();
    const idx = db.students.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) throw new Error('Student not found');
    db.students[idx] = { ...db.students[idx], ...updates };
    DemoStore.saveData(db);
    return db.students[idx];
  },

  async deleteStudent(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/students/${id}`, { method: 'DELETE' });
    }
    const db = DemoStore.getData();
    db.students = db.students.filter((s) => String(s.id) !== String(id));
    DemoStore.saveData(db);
    return true;
  },

  async getDepartments() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/departments');
    return DemoStore.getData().departments;
  },

  async saveDepartment(dept) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      const method = dept.id ? 'PUT' : 'POST';
      const path = dept.id ? `/departments/${dept.id}` : '/departments';
      return this.request(path, { method, body: JSON.stringify(dept) });
    }
    const db = DemoStore.getData();
    if (dept.id) {
      const idx = db.departments.findIndex((d) => String(d.id) === String(dept.id));
      if (idx !== -1) db.departments[idx] = { ...db.departments[idx], ...dept };
    } else {
      db.departments.push({ ...dept, id: Date.now() });
    }
    DemoStore.saveData(db);
    return dept;
  },

  async deleteDepartment(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/departments/${id}`, { method: 'DELETE' });
    }
    const db = DemoStore.getData();
    db.departments = db.departments.filter((d) => String(d.id) !== String(id));
    DemoStore.saveData(db);
    return true;
  },

  async getOfficers() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/officers');
    return DemoStore.getData().officers;
  },

  async saveOfficer(officer) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      const method = officer.id ? 'PUT' : 'POST';
      const path = officer.id ? `/officers/${officer.id}` : '/officers';
      return this.request(path, { method, body: JSON.stringify(officer) });
    }
    const db = DemoStore.getData();
    if (officer.id) {
      const idx = db.officers.findIndex((o) => String(o.id) === String(officer.id));
      if (idx !== -1) db.officers[idx] = { ...db.officers[idx], ...officer };
    } else {
      db.officers.unshift({ ...officer, id: Date.now(), role: 'DEPARTMENT_OFFICER' });
    }
    DemoStore.saveData(db);
    return officer;
  },

  async getClearanceRequests() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/clearances');
    return DemoStore.getData().clearanceRequests;
  },

  async getStudentClearance(studentIdOrRef) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/student/${studentIdOrRef}`);
    const db = DemoStore.getData();
    const query = String(studentIdOrRef || '').trim().toLowerCase().replace(/\//g, '-');
    return (
      db.clearanceRequests.find(
        (c) =>
          c.studentId.toLowerCase() === query ||
          c.referenceNo.toLowerCase() === query
      ) || null
    );
  },

  async verifyCertificate(certificateNo) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/verify/${certificateNo}`);
    const db = DemoStore.getData();
    const q = String(certificateNo || '').trim().toLowerCase();
    return (
      db.clearanceRequests.find(
        (c) =>
          c.overallStatus === 'Fully Cleared' &&
          ((c.certificateNo && c.certificateNo.toLowerCase() === q) ||
            c.referenceNo.toLowerCase() === q)
      ) || null
    );
  },

  async submitClearanceRequest(payload) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/clearances', { method: 'POST', body: JSON.stringify(payload) });
    }
    const db = DemoStore.getData();
    const activeDepts = db.departments.filter((d) => d.active && d.required);
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newId = Math.floor(5000 + Math.random() * 4000);
    const requestRecord = {
      id: newId,
      referenceNo: `CLR-2026-${newId}`,
      studentId: payload.studentId,
      studentName: payload.studentName,
      program: payload.program,
      faculty: payload.faculty,
      reason: payload.reason,
      academicSession: payload.academicSession,
      submittedAt: nowStr,
      notes: payload.notes || '',
      overallStatus: 'Pending',
      departmentReviews: activeDepts.map((dept) => ({
        departmentId: dept.id,
        departmentName: dept.name,
        status: 'Pending',
        officerName: dept.headName,
        reviewedAt: null,
        comment: 'Waiting for department review.'
      }))
    };

    const existingIdx = db.clearanceRequests.findIndex((c) => c.studentId === payload.studentId);
    if (existingIdx !== -1) {
      db.clearanceRequests[existingIdx] = requestRecord;
    } else {
      db.clearanceRequests.unshift(requestRecord);
    }

    db.activities.unshift({
      id: Date.now(),
      actor: `${payload.studentName} (Student)`,
      action: `Submitted ${payload.reason} request ${requestRecord.referenceNo}`,
      status: 'Pending',
      time: nowStr
    });

    db.notifications.unshift({
      id: Date.now(),
      studentId: payload.studentId,
      title: 'Clearance Request Submitted',
      message: `Your request ${requestRecord.referenceNo} has been routed to ${activeDepts.length} DBU departments.`,
      type: 'Pending',
      createdAt: nowStr,
      read: false
    });

    DemoStore.saveData(db);
    return requestRecord;
  },

  async reviewDepartmentClearance({ requestId, departmentId, status, comment, officerName }) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/clearances/${requestId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ departmentId, status, comment, officerName })
      });
    }
    const db = DemoStore.getData();
    const reqItem = db.clearanceRequests.find((r) => String(r.id) === String(requestId));
    if (!reqItem) throw new Error('Clearance request not found');

    const review = reqItem.departmentReviews.find((d) => Number(d.departmentId) === Number(departmentId));
    if (!review) throw new Error('Department step not found');

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    review.status = status;
    review.comment = comment;
    review.officerName = officerName || review.officerName;
    review.reviewedAt = nowStr;

    reqItem.overallStatus = computeOverallClearanceStatus(reqItem.departmentReviews);
    if (reqItem.overallStatus === 'Fully Cleared' && !reqItem.certificateNo) {
      reqItem.certificateNo = `DBU-CERT-2026-${reqItem.studentId.replace(/[^0-9]/g, '').slice(-4)}`;
    }

    db.activities.unshift({
      id: Date.now(),
      actor: `${review.officerName} (${review.departmentName})`,
      action: `${status} clearance for ${reqItem.studentName} (${reqItem.studentId})`,
      status,
      time: nowStr
    });

    db.notifications.unshift({
      id: Date.now(),
      studentId: reqItem.studentId,
      title: `${review.departmentName} ${status}`,
      message: comment,
      type: status,
      createdAt: nowStr,
      read: false
    });

    DemoStore.saveData(db);
    return reqItem;
  },

  async resubmitRejectedStep(requestId, departmentId, studentNote) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/clearances/${requestId}/resubmit`, {
        method: 'PATCH',
        body: JSON.stringify({ departmentId, studentNote })
      });
    }
    const db = DemoStore.getData();
    const reqItem = db.clearanceRequests.find((r) => String(r.id) === String(requestId));
    if (!reqItem) throw new Error('Clearance request not found');
    const review = reqItem.departmentReviews.find((d) => Number(d.departmentId) === Number(departmentId));
    if (!review) throw new Error('Department step not found');

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    review.status = 'Pending';
    review.comment = studentNote
      ? `Student resubmitted: ${studentNote}`
      : 'Student resolved issue and requested re-review.';
    review.reviewedAt = null;
    reqItem.overallStatus = computeOverallClearanceStatus(reqItem.departmentReviews);

    db.activities.unshift({
      id: Date.now(),
      actor: `${reqItem.studentName} (Student)`,
      action: `Resubmitted ${review.departmentName} step (${reqItem.referenceNo})`,
      status: 'Pending',
      time: nowStr
    });

    DemoStore.saveData(db);
    return reqItem;
  },

  async getNotifications(studentId) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/notifications?studentId=${studentId}`);
    const db = DemoStore.getData();
    return studentId
      ? db.notifications.filter((n) => n.studentId === studentId)
      : db.notifications;
  },

  async markNotificationRead(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/notifications/${id}/read`, { method: 'PATCH' });
    }
    const db = DemoStore.getData();
    const item = db.notifications.find((n) => String(n.id) === String(id));
    if (item) item.read = true;
    DemoStore.saveData(db);
    return true;
  },

  async markAllNotificationsRead(studentId) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/notifications/read-all`, { method: 'PATCH' });
    }
    const db = DemoStore.getData();
    db.notifications.forEach((n) => {
      if (!studentId || n.studentId === studentId) n.read = true;
    });
    DemoStore.saveData(db);
    return true;
  },

  async getActivities() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/reports/activities');
    return DemoStore.getData().activities;
  }
};
