/**
 * React REST API Service & DBU Demo Store
 * Toggle USE_LOCAL_DEMO_DATA = false (or build with VITE_USE_LOCAL_DEMO_DATA=false) when Java Spring Boot + Supabase PostgreSQL backend is live.
 */

import {
  normalizeDbuId,
  validateCode,
  validateDbuId,
  validateEmail,
  validateLettersOnlyText,
  validatePersonName,
  validatePhone,
  validateUsername
} from '../utils/validation';

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  USE_LOCAL_DEMO_DATA: import.meta.env.VITE_USE_LOCAL_DEMO_DATA !== undefined
    ? import.meta.env.VITE_USE_LOCAL_DEMO_DATA === 'true'
    : true,
  STORAGE_KEY: 'dbu_clear_demo_db_v9',
  TOKEN_KEY: 'dbu_clear_jwt_token',
  SESSION_KEY: 'dbu_clear_active_user'
};

export const INITIAL_DEMO_DATA = {
  clearanceSettings: {
    open: true,
    openAt: '2026-01-01T08:00',
    closeAt: '2027-12-31T17:00',
    academicSession: '2025/2026',
    notice: 'Clearance submission is open for eligible Debre Berhan University students.',
    updatedAt: '2026-12-19 08:00'
  },
  colleges: [
    { id: 1, name: 'College of Natural and Computational Sciences', description: 'Natural and computational science programs at Debre Berhan University.' },
    { id: 2, name: 'College of Social Sciences and Humanities', description: 'Social science, humanities, and legal studies.' },
    { id: 3, name: 'College of Engineering', description: 'Engineering and applied technology programs.' },
    { id: 4, name: 'College of Business and Economics', description: 'Business, finance, economics, and management programs.' },
    { id: 5, name: 'College of Computing', description: 'Computing, software, and data science programs.' },
    { id: 6, name: 'College of Education', description: 'Teacher education and pedagogical sciences.' },
    { id: 7, name: 'College of Agriculture and Natural Resource Sciences (COANRS)', description: 'Agricultural and natural resource management programs.' },
    { id: 8, name: 'College of Medicine and Health Sciences', description: 'Medicine and public health programs.' }
  ],
  academicDepartments: [
    { id: 201, collegeId: 2, name: 'Law' },
    { id: 202, collegeId: 2, name: 'Civics & Ethical Studies' },
    { id: 301, collegeId: 3, name: 'Civil Engineering' },
    { id: 302, collegeId: 3, name: 'Electrical and Computer Engineering' },
    { id: 303, collegeId: 3, name: 'Mechanical Engineering' },
    { id: 304, collegeId: 3, name: 'Chemical Engineering' },
    { id: 305, collegeId: 3, name: 'Food Engineering' },
    { id: 306, collegeId: 3, name: 'Industrial Engineering' },
    { id: 307, collegeId: 3, name: 'Surveying Engineering' },
    { id: 308, collegeId: 3, name: 'Construction Technology and Management' },
    { id: 309, collegeId: 3, name: 'Geology' },
    { id: 401, collegeId: 4, name: 'Economics' },
    { id: 402, collegeId: 4, name: 'Accounting and Finance' },
    { id: 403, collegeId: 4, name: 'Management' },
    { id: 404, collegeId: 4, name: 'Tourism and Hospitality Management' },
    { id: 405, collegeId: 4, name: 'Marketing Management' },
    { id: 406, collegeId: 4, name: 'Logistics and Supply Chain Management' },
    { id: 501, collegeId: 5, name: 'Software Engineering' },
    { id: 502, collegeId: 5, name: 'Computer Science' },
    { id: 503, collegeId: 5, name: 'Information Technology' },
    { id: 504, collegeId: 5, name: 'Information Systems' },
    { id: 505, collegeId: 5, name: 'Data Science' },
    { id: 701, collegeId: 7, name: 'Animal Science' },
    { id: 702, collegeId: 7, name: 'Biotechnology' },
    { id: 703, collegeId: 7, name: 'Horticulture' },
    { id: 704, collegeId: 7, name: 'Plant Science' },
    { id: 705, collegeId: 7, name: 'Natural Resource Management' },
    { id: 706, collegeId: 7, name: 'Agricultural Economics' },
    { id: 801, collegeId: 8, name: 'Public Health' }
  ],
  departments: [
    { id: 1, code: 'LIB', name: 'DBU Main Library', headName: 'W/ro Tigist Bekele', email: 'library@dbu.edu.et', location: 'Main Knowledge Center, Ground Floor', required: true, active: true, description: 'Verifies return of borrowed textbooks, thesis copies, and overdue library fines.' },
    { id: 2, code: 'FIN', name: 'Finance & Student Billing', headName: 'Ato Dawit Mekonnen', email: 'finance@dbu.edu.et', location: 'Administration Building, Room 104', required: true, active: true, description: 'Confirms settlement of cost-sharing agreements, tuition, and lab breakage fees.' },
    { id: 3, code: 'REG', name: 'Office of the Registrar', headName: 'Dr. Tilahun Worku', email: 'registrar@dbu.edu.et', location: 'Main Registrar Complex, Window 3', required: true, active: true, description: 'Audits academic records, senior essay/thesis submission, and credit completion.' },
    { id: 4, code: 'DRM', name: 'Student Dormitory & Housing', headName: 'Ato Yohannes Alemu', email: 'dormitory@dbu.edu.et', location: 'Student Dormitory Block A, Warden Office', required: true, active: true, description: 'Verifies dorm room key handover, mattress/locker inventory, and room condition.' },
    { id: 5, code: 'ICT', name: 'ICT Directorate & University ID', headName: 'Eng. Hanna Girma', email: 'ict@dbu.edu.et', location: 'DBU ICT Center, Level 2', required: true, active: true, description: 'Deactivates student smart ID cards and verifies loaned lab/network equipment.' },
    { id: 6, code: 'CAF', name: 'Student Cafeteria & Services', headName: 'W/ro Mekdes Hailu', email: 'studentservices@dbu.edu.et', location: 'Student Dining & Union Complex, Room 12', required: true, active: true, description: 'Clears meal card accounts, sports gear loans, and student union property.' },
    { id: 7, code: 'BKS', name: 'DBU Book Store', headName: 'Ato Girma Tesfaye', email: 'bookstore@dbu.edu.et', location: 'Central Textbook Store, Block B', required: true, active: true, description: 'Records course textbooks and reference modules lent to students.' }
  ],
  officers: [
    { id: 101, staffId: 'DBU2501001', fullName: 'Tigist Bekele', email: 'officer.library@dbu.edu.et', departmentId: 1, departmentName: 'DBU Main Library', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5401' },
    { id: 102, staffId: 'DBU2501002', fullName: 'Dawit Mekonnen', email: 'officer.finance@dbu.edu.et', departmentId: 2, departmentName: 'Finance & Student Billing', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5402' },
    { id: 103, staffId: 'DBU2501003', fullName: 'Dr. Tilahun Worku', email: 'officer.registrar@dbu.edu.et', departmentId: 3, departmentName: 'Office of the Registrar', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5403' },
    { id: 104, staffId: 'DBU2501004', fullName: 'Yohannes Alemu', email: 'officer.dormitory@dbu.edu.et', departmentId: 4, departmentName: 'Student Dormitory & Housing', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5404' },
    { id: 105, staffId: 'DBU2501005', fullName: 'Hanna Girma', email: 'officer.ict@dbu.edu.et', departmentId: 5, departmentName: 'ICT Directorate & University ID', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5405' },
    { id: 106, staffId: 'DBU2501006', fullName: 'Mekdes Hailu', email: 'officer.cafeteria@dbu.edu.et', departmentId: 6, departmentName: 'Student Cafeteria & Services', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5406' },
    { id: 107, staffId: 'DBU2501007', fullName: 'Girma Tesfaye', email: 'officer.bookstore@dbu.edu.et', departmentId: 7, departmentName: 'DBU Book Store', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5407' },
    { id: 201, staffId: 'DBU2502501', fullName: 'Eng. Dawit Tadesse', email: 'officer.se@dbu.edu.et', collegeId: 5, collegeName: 'College of Computing', academicDepartmentId: 501, academicDepartmentName: 'Software Engineering', departmentId: 501, departmentName: 'Software Engineering', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5501' },
    { id: 202, staffId: 'DBU2502502', fullName: 'W/ro Meron Bekele', email: 'officer.cs@dbu.edu.et', collegeId: 5, collegeName: 'College of Computing', academicDepartmentId: 502, academicDepartmentName: 'Computer Science', departmentId: 502, departmentName: 'Computer Science', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5502' },
    { id: 203, staffId: 'DBU2502301', fullName: 'Eng. Solomon Lemma', email: 'officer.civil@dbu.edu.et', collegeId: 3, collegeName: 'College of Engineering', academicDepartmentId: 301, academicDepartmentName: 'Civil Engineering', departmentId: 301, departmentName: 'Civil Engineering', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5503' },
    { id: 204, staffId: 'DBU2502402', fullName: 'Ato Samuel Hailu', email: 'officer.accounting@dbu.edu.et', collegeId: 4, collegeName: 'College of Business and Economics', academicDepartmentId: 402, academicDepartmentName: 'Accounting and Finance', departmentId: 402, departmentName: 'Accounting and Finance', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5504' },
    { id: 205, staffId: 'DBU2502801', fullName: 'Dr. Kalkidan Tesfaye', email: 'officer.health@dbu.edu.et', collegeId: 8, collegeName: 'College of Medicine and Health Sciences', academicDepartmentId: 801, academicDepartmentName: 'Public Health', departmentId: 801, departmentName: 'Public Health', role: 'DEPARTMENT_OFFICER', status: 'Active', phone: '+251 11 681 5505' }
  ],
  students: [
    { id: 1, studentId: 'DBU1501580', firstName: 'Selamawit', lastName: 'Tadesse', fullName: 'Selamawit Tadesse', sex: 'Female', email: 'selamawit.tadesse@student.dbu.edu.et', phone: '+251 91 234 5678', collegeId: 5, departmentId: 501, faculty: 'College of Computing', department: 'Software Engineering', program: 'B.Sc. Software Engineering', academicYear: 'Year 4 (Graduating)', classYear: 'Year 4', studyAcademicYear: '2025/2026', graduationClass: '2026', address: 'DBU Main University, Block 14 Room 208', emergencyContact: 'Tadesse Kebede (+251 91 112 3344)', accountStatus: 'Active', registered: true, createdAt: '2022-10-05' },
    { id: 2, studentId: 'DBU1501581', firstName: 'Abebe', lastName: 'Kebede', fullName: 'Abebe Kebede', sex: 'Male', email: 'abebe.kebede@student.dbu.edu.et', phone: '+251 92 442 1934', collegeId: 4, departmentId: 402, faculty: 'College of Business and Economics', department: 'Accounting and Finance', program: 'B.A. Accounting & Finance', academicYear: 'Year 4 (Graduating)', classYear: 'Year 4', studyAcademicYear: '2025/2026', graduationClass: '2026', address: 'Debre Berhan, Kebele 04', emergencyContact: 'Almaz Kebede (+251 91 442 0011)', accountStatus: 'Active', registered: true, createdAt: '2022-10-03' },
    { id: 3, studentId: 'DBU1607550', firstName: 'Biniyam', lastName: 'Tesfaye', fullName: 'Biniyam Tesfaye', sex: 'Male', email: 'biniyam.tesfaye@student.dbu.edu.et', phone: '+251 93 731 5520', collegeId: 8, departmentId: 801, faculty: 'College of Medicine and Health Sciences', department: 'Public Health', program: 'B.Sc. Public Health', academicYear: 'Year 3', classYear: 'Year 3', studyAcademicYear: '2025/2026', graduationClass: '2027', address: 'DBU University Dormitory, Block 08', emergencyContact: 'Tesfaye Lemma (+251 91 731 1188)', accountStatus: 'Active', registered: false, createdAt: '2023-10-10' },
    { id: 4, studentId: 'DBU1506310', firstName: 'Bereket', lastName: 'Assefa', fullName: 'Bereket Assefa', sex: 'Male', email: 'bereket.assefa@student.dbu.edu.et', phone: '+251 91 619 3302', collegeId: 3, departmentId: 301, faculty: 'College of Engineering', department: 'Civil Engineering', program: 'B.Sc. Civil Engineering', academicYear: 'Year 5 (Graduating)', classYear: 'Year 5', studyAcademicYear: '2025/2026', graduationClass: '2026', address: 'DBU Main University, Block 03 Room 112', emergencyContact: 'Mulu Assefa (+251 91 619 7741)', accountStatus: 'Active', registered: false, createdAt: '2021-10-07' },
    { id: 5, studentId: 'DBU1508840', firstName: 'Rahel', lastName: 'Desta', fullName: 'Rahel Desta', sex: 'Female', email: 'rahel.desta@student.dbu.edu.et', phone: '+251 94 390 7122', collegeId: 2, departmentId: 202, faculty: 'College of Social Sciences and Humanities', department: 'Civics & Ethical Studies', program: 'B.A. Civics & Ethical Studies', academicYear: 'Year 4 (Graduating)', classYear: 'Year 4', studyAcademicYear: '2025/2026', graduationClass: '2026', address: 'Debre Berhan, Kebele 07', emergencyContact: 'Desta Bekele (+251 91 390 1122)', accountStatus: 'Active', registered: false, createdAt: '2022-10-04' },
    { id: 6, studentId: 'DBU1703110', firstName: 'Elias', lastName: 'Solomon', fullName: 'Elias Solomon', sex: 'Male', email: 'elias.solomon@student.dbu.edu.et', phone: '+251 91 504 6620', collegeId: 5, departmentId: 502, faculty: 'College of Computing', department: 'Computer Science', program: 'B.Sc. Computer Science', academicYear: 'Year 2', classYear: 'Year 2', studyAcademicYear: '2025/2026', graduationClass: '2028', address: 'DBU Dormitory Block 11', emergencyContact: 'Solomon Haile (+251 91 504 8899)', accountStatus: 'Active', registered: false, createdAt: '2024-10-08' }
  ],
  lentMaterials: [
    { id: 7001, departmentId: 4, departmentName: 'Student Dormitory & Housing', studentId: 'DBU1501580', studentName: 'Selamawit Tadesse', itemCode: 'DRM-KEY-208', itemName: 'Block 14 Room 208 Locker Padlock & Spare Key', quantity: 1, lentDate: '2025-10-12', status: 'Unreturned', syncedToCentral: true, notes: 'Must be returned to Block 14 proctor desk.' },
    { id: 7002, departmentId: 1, departmentName: 'DBU Main Library', studentId: 'DBU1506310', studentName: 'Bereket Assefa', itemCode: 'LIB-BK-4419', itemName: 'Structural Design Handbook (4th Ed.)', quantity: 1, lentDate: '2026-09-18', status: 'Fine Due', syncedToCentral: true, notes: 'Returned late; 150 ETB overdue fine unpaid.' },
    { id: 7003, departmentId: 1, departmentName: 'DBU Main Library', studentId: 'DBU1501580', studentName: 'Selamawit Tadesse', itemCode: 'LIB-BK-1120', itemName: 'Software Engineering: A Practitioner Approach', quantity: 1, lentDate: '2026-10-02', status: 'Returned', syncedToCentral: true, notes: 'Returned in good condition.' },
    { id: 7004, departmentId: 5, departmentName: 'ICT Directorate & University ID', studentId: 'DBU1607550', studentName: 'Biniyam Tesfaye', itemCode: 'ICT-CRD-0755', itemName: 'DBU Smart University ID & Lab Token', quantity: 1, lentDate: '2023-10-15', status: 'Unreturned', syncedToCentral: false, notes: 'Pending card surrender at ICT Center.' },
    { id: 7005, departmentId: 6, departmentName: 'Student Cafeteria & Services', studentId: 'DBU1501580', studentName: 'Selamawit Tadesse', itemCode: 'CAF-CRD-0418', itemName: 'Student Meal Card & Tray Token', quantity: 1, lentDate: '2022-10-08', status: 'Unreturned', syncedToCentral: false, notes: 'Awaiting meal card return at dining office.' },
    { id: 7006, departmentId: 7, departmentName: 'DBU Book Store', studentId: 'DBU1501580', studentName: 'Selamawit Tadesse', itemCode: 'BKS-MOD-204', itemName: 'Operating Systems Course Textbook', quantity: 1, lentDate: '2025-10-20', status: 'Returned', syncedToCentral: true, notes: 'Text module returned in good condition.' },
    { id: 7007, departmentId: 2, departmentName: 'Finance & Student Billing', studentId: 'DBU1506310', studentName: 'Bereket Assefa', itemCode: 'FIN-LAB-2026', itemName: 'Civil Lab Breakage & Tuition Balance', quantity: 1, lentDate: '2026-10-05', status: 'Unpaid', syncedToCentral: true, notes: '320 ETB lab fee pending settlement.' }
  ],
  clearanceRequests: [
    {
      id: 5001, referenceNo: 'CLR-2026-5001', studentId: 'DBU1501580', studentName: 'Selamawit Tadesse',
      collegeId: 5, departmentId: 501, departmentName: 'Software Engineering', assignedOfficerId: 201, assignedOfficerName: 'Eng. Dawit Tadesse',
      program: 'B.Sc. Software Engineering', faculty: 'College of Computing', reason: 'Graduation Clearance',
      academicSession: '2025/2026', submittedAt: '2026-11-24 09:15',
      notes: 'Final year software project bound copy submitted and library textbooks returned.', overallStatus: 'Pending',
      departmentReviews: [
        { departmentId: 501, departmentName: 'Software Engineering Department', status: 'Pending', officerName: 'Eng. Dawit Tadesse', reviewedAt: null, comment: 'Automatically routed to Eng. Dawit Tadesse.' },
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Approved', officerName: 'Tigist Bekele', reviewedAt: '2026-11-25 11:20', comment: 'All 4 borrowed reference books returned in good condition. Zero overdue fines.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Approved', officerName: 'Dawit Mekonnen', reviewedAt: '2026-11-26 14:05', comment: 'Cost-sharing form and graduation fee receipt verified.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Pending', officerName: 'Dr. Tilahun Worku', reviewedAt: null, comment: 'Final transcript audit in progress.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Rejected', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-27 10:40', comment: 'Block 14 Room 208 locker padlock and spare key have not been handed over to the proctor.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Approved', officerName: 'Hanna Girma', reviewedAt: '2026-11-26 16:30', comment: 'DBU university ID card verified and network account queued for alumni closure.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Pending', officerName: 'Mekdes Hailu', reviewedAt: null, comment: 'Awaiting meal card deactivation sign-off.' },
        { departmentId: 7, departmentName: 'DBU Book Store', status: 'Approved', officerName: 'Girma Tesfaye', reviewedAt: '2026-11-25 16:00', comment: 'Operating Systems textbook returned.' }
      ]
    },
    {
      id: 5002, referenceNo: 'CLR-2026-5002', studentId: 'DBU1501581', studentName: 'Abebe Kebede',
      collegeId: 4, departmentId: 402, departmentName: 'Accounting and Finance', assignedOfficerId: 204, assignedOfficerName: 'Ato Samuel Hailu',
      program: 'B.A. Accounting & Finance', faculty: 'College of Business and Economics', reason: 'Graduation Clearance',
      academicSession: '2025/2026', submittedAt: '2026-11-18 10:00', notes: 'Non-boarding student; cost-sharing and library obligations settled.',
      overallStatus: 'Fully Cleared', certificateNo: 'DBU-CERT-2026-1501',
      departmentReviews: [
        { departmentId: 402, departmentName: 'Accounting and Finance Department', status: 'Approved', officerName: 'Ato Samuel Hailu', reviewedAt: '2026-11-19 08:30', comment: 'Department exit clearance approved.' },
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Approved', officerName: 'Tigist Bekele', reviewedAt: '2026-11-19 09:10', comment: 'No pending loans.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Approved', officerName: 'Dawit Mekonnen', reviewedAt: '2026-11-19 15:40', comment: 'Cost-sharing verified.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Approved', officerName: 'Dr. Tilahun Worku', reviewedAt: '2026-11-20 11:00', comment: 'All academic credits verified.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-20 13:20', comment: 'Non-dormitory status confirmed.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Approved', officerName: 'Hanna Girma', reviewedAt: '2026-11-21 10:15', comment: 'ID card cleared.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-21 16:00', comment: 'Cleared.' },
        { departmentId: 7, departmentName: 'DBU Book Store', status: 'Approved', officerName: 'Girma Tesfaye', reviewedAt: '2026-11-21 16:30', comment: 'No unpaid bookstore items.' }
      ]
    },
    {
      id: 5003, referenceNo: 'CLR-2026-5003', studentId: 'DBU1607550', studentName: 'Biniyam Tesfaye',
      collegeId: 8, departmentId: 801, departmentName: 'Public Health', assignedOfficerId: 205, assignedOfficerName: 'Dr. Kalkidan Tesfaye',
      program: 'B.Sc. Public Health', faculty: 'College of Medicine and Health Sciences', reason: 'University Transfer',
      academicSession: '2025/2026', submittedAt: '2026-11-28 13:45', notes: 'Requesting academic transfer to Addis Ababa clinical attachment program.',
      overallStatus: 'Pending',
      departmentReviews: [
        { departmentId: 801, departmentName: 'Public Health Department', status: 'Pending', officerName: 'Dr. Kalkidan Tesfaye', reviewedAt: null, comment: 'Automatically routed to Dr. Kalkidan Tesfaye.' },
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Pending', officerName: 'Tigist Bekele', reviewedAt: null, comment: 'Awaiting review.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Approved', officerName: 'Dawit Mekonnen', reviewedAt: '2026-11-29 09:30', comment: 'Transfer billing cleared.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Pending', officerName: 'Dr. Tilahun Worku', reviewedAt: null, comment: 'Preparing official transcript.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-29 14:15', comment: 'Block 08 room inspected and key returned.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Pending', officerName: 'Hanna Girma', reviewedAt: null, comment: 'Awaiting Smart ID surrender.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-29 16:00', comment: 'Meal card surrendered.' },
        { departmentId: 7, departmentName: 'DBU Book Store', status: 'Pending', officerName: 'Girma Tesfaye', reviewedAt: null, comment: 'Checking textbook module balance.' }
      ]
    },
    {
      id: 5004, referenceNo: 'CLR-2026-5004', studentId: 'DBU1506310', studentName: 'Bereket Assefa',
      collegeId: 3, departmentId: 301, departmentName: 'Civil Engineering', assignedOfficerId: 203, assignedOfficerName: 'Eng. Solomon Lemma',
      program: 'B.Sc. Civil Engineering', faculty: 'College of Engineering', reason: 'Graduation Clearance',
      academicSession: '2025/2026', submittedAt: '2026-11-25 15:20', notes: 'Surveying equipment returned to civil engineering lab store.',
      overallStatus: 'Pending',
      departmentReviews: [
        { departmentId: 301, departmentName: 'Civil Engineering Department', status: 'Pending', officerName: 'Eng. Solomon Lemma', reviewedAt: null, comment: 'Automatically routed to Eng. Solomon Lemma.' },
        { departmentId: 1, departmentName: 'DBU Main Library', status: 'Rejected', officerName: 'Tigist Bekele', reviewedAt: '2026-11-26 10:12', comment: 'Overdue fine of 150 ETB for Structural Design Handbook.' },
        { departmentId: 2, departmentName: 'Finance & Student Billing', status: 'Pending', officerName: 'Dawit Mekonnen', reviewedAt: null, comment: 'Pending 320 ETB civil lab fee receipt.' },
        { departmentId: 3, departmentName: 'Office of the Registrar', status: 'Approved', officerName: 'Dr. Tilahun Worku', reviewedAt: '2026-11-27 09:05', comment: '5-year engineering credit audit passed.' },
        { departmentId: 4, departmentName: 'Student Dormitory & Housing', status: 'Approved', officerName: 'Yohannes Alemu', reviewedAt: '2026-11-27 11:45', comment: 'Block 03 key returned.' },
        { departmentId: 5, departmentName: 'ICT Directorate & University ID', status: 'Approved', officerName: 'Hanna Girma', reviewedAt: '2026-11-27 12:30', comment: 'Cleared.' },
        { departmentId: 6, departmentName: 'Student Cafeteria & Services', status: 'Approved', officerName: 'Mekdes Hailu', reviewedAt: '2026-11-28 08:50', comment: 'Cleared.' },
        { departmentId: 7, departmentName: 'DBU Book Store', status: 'Approved', officerName: 'Girma Tesfaye', reviewedAt: '2026-11-28 09:20', comment: 'Cleared.' }
      ]
    },
    {
      id: 5005, referenceNo: 'CLR-2026-5005', studentId: 'DBU1508840', studentName: 'Rahel Desta',
      collegeId: 2, departmentId: 202, departmentName: 'Civics & Ethical Studies',
      program: 'B.A. Civics & Ethical Studies', faculty: 'College of Social Sciences and Humanities', reason: 'Graduation Clearance',
      academicSession: '2025/2026', submittedAt: '2026-11-20 08:40', notes: 'All university obligations completed.',
      overallStatus: 'Fully Cleared', certificateNo: 'DBU-CERT-2026-1508',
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
    { id: 901, studentId: 'DBU1501580', title: 'Student Dormitory & Housing Rejected Your Step', message: 'Block 14 Room 208 locker padlock and spare key have not been handed over to the proctor.', type: 'Rejected', createdAt: '2026-11-27 10:40', read: false },
    { id: 902, studentId: 'DBU1501580', title: 'ICT Directorate & University ID Approved', message: 'Eng. Hanna Girma approved your ICT clearance step.', type: 'Approved', createdAt: '2026-11-26 16:30', read: false },
    { id: 903, studentId: 'DBU1501580', title: 'Finance & Student Billing Approved', message: 'Your cost-sharing form and graduation fee receipt have been verified.', type: 'Approved', createdAt: '2026-11-26 14:05', read: true },
    { id: 904, studentId: 'DBU1501580', title: 'DBU Main Library Approved', message: 'All 4 borrowed reference books returned in good condition.', type: 'Approved', createdAt: '2026-11-25 11:20', read: true }
  ],
  activities: [
    { id: 1, actor: 'Yohannes Alemu (Dormitory)', action: 'Rejected clearance step for Selamawit Tadesse (DBU1501580)', status: 'Rejected', time: '2026-11-27 10:40' },
    { id: 2, actor: 'Hanna Girma (ICT Directorate)', action: 'Approved clearance step for Bereket Assefa (DBU1506310)', status: 'Approved', time: '2026-11-27 12:30' },
    { id: 3, actor: 'Biniyam Tesfaye (Student)', action: 'Submitted University Transfer clearance request CLR-2026-5003', status: 'Pending', time: '2026-11-28 13:45' },
    { id: 4, actor: 'Tigist Bekele (DBU Library)', action: 'Rejected clearance step for Bereket Assefa (150 ETB overdue fine)', status: 'Rejected', time: '2026-11-26 10:12' },
    { id: 5, actor: 'DBU Registrar System', action: 'Issued Final Certificate DBU-CERT-2026-1508 to Rahel Desta', status: 'Fully Cleared', time: '2026-11-22 15:05' }
  ]
};

export const DEMO_USERS = {
  ADMIN: { id: 1, role: 'ADMIN', roleLabel: 'Administrator', fullName: 'Dr. Mulugeta Bekele', username: 'admin.dbu', email: 'admin@dbu.edu.et', identifier: 'DBU3501001', departmentName: 'DBU ICT & Registrar Office' },
  STUDENT: { id: 1, role: 'STUDENT', roleLabel: 'Student', fullName: 'Selamawit Tadesse', username: 'selamawit.tadesse', email: 'selamawit.tadesse@student.dbu.edu.et', identifier: 'DBU1501580', studentId: 'DBU1501580', program: 'B.Sc. Software Engineering', faculty: 'College of Computing' },
  DEPARTMENT_OFFICER: { id: 104, role: 'DEPARTMENT_OFFICER', roleLabel: 'Department Officer', fullName: 'Yohannes Alemu', username: 'officer.dormitory', email: 'officer.dormitory@dbu.edu.et', identifier: 'DBU2501004', departmentId: 4, departmentName: 'Student Dormitory & Housing' }
};

export const DemoStore = {
  getData() {
    const raw = localStorage.getItem(API_CONFIG.STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
      return JSON.parse(JSON.stringify(INITIAL_DEMO_DATA));
    }
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.students)) {
        parsed.students = parsed.students.map((s) => ({
          ...s,
          registered: s.registered !== undefined ? s.registered : Boolean(s.fullName && s.email)
        }));
      }
      return parsed;
    } catch {
      localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(INITIAL_DEMO_DATA));
      return JSON.parse(JSON.stringify(INITIAL_DEMO_DATA));
    }
  },
  saveData(data) {
    localStorage.setItem(API_CONFIG.STORAGE_KEY, JSON.stringify(data));
  }
};

function computeOverallClearanceStatus(reviews = []) {
  if (!reviews.length) return 'Pending';
  if (reviews.every((r) => r.status === 'Approved')) return 'Fully Cleared';
  if (reviews.some((r) => r.status === 'Rejected')) return 'Rejected';
  return 'Pending';
}

function nowTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const ApiService = {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem(API_CONFIG.TOKEN_KEY);
    const res = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
    if (res.status === 401) {
      localStorage.removeItem(API_CONFIG.SESSION_KEY);
      localStorage.removeItem(API_CONFIG.TOKEN_KEY);
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `API Error (${res.status})`);
    }
    return res.status === 204 ? null : res.json();
  },

  async getColleges() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/academics/colleges');
    const db = DemoStore.getData();
    return db.colleges || INITIAL_DEMO_DATA.colleges;
  },

  async getAcademicDepartments(collegeId) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(collegeId ? `/academics/colleges/${collegeId}/departments` : '/academics/departments');
    }
    const db = DemoStore.getData();
    const list = db.academicDepartments || INITIAL_DEMO_DATA.academicDepartments;
    return collegeId ? list.filter((d) => Number(d.collegeId) === Number(collegeId)) : list;
  },

  async saveCollege(college) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(college.id ? `/academics/colleges/${college.id}` : '/academics/colleges', {
        method: college.id ? 'PUT' : 'POST',
        body: JSON.stringify(college)
      });
    }
    const db = DemoStore.getData();
    db.colleges = db.colleges || [...INITIAL_DEMO_DATA.colleges];
    if (college.id) {
      const idx = db.colleges.findIndex((c) => Number(c.id) === Number(college.id));
      if (idx !== -1) db.colleges[idx] = { ...db.colleges[idx], ...college };
    } else {
      db.colleges.push({ ...college, id: Date.now() });
    }
    DemoStore.saveData(db);
    return college;
  },

  async saveAcademicDepartment(dept) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(dept.id ? `/academics/departments/${dept.id}` : `/academics/colleges/${dept.collegeId}/departments`, {
        method: dept.id ? 'PUT' : 'POST',
        body: JSON.stringify(dept)
      });
    }
    const db = DemoStore.getData();
    db.academicDepartments = db.academicDepartments || [...INITIAL_DEMO_DATA.academicDepartments];
    if (dept.id) {
      const idx = db.academicDepartments.findIndex((d) => Number(d.id) === Number(dept.id));
      if (idx !== -1) db.academicDepartments[idx] = { ...db.academicDepartments[idx], ...dept };
    } else {
      db.academicDepartments.push({ ...dept, id: Date.now(), collegeId: Number(dept.collegeId) });
    }
    DemoStore.saveData(db);
    return dept;
  },

  async deleteAcademicDepartment(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/academics/departments/${id}`, { method: 'DELETE' });
    const db = DemoStore.getData();
    db.academicDepartments = (db.academicDepartments || INITIAL_DEMO_DATA.academicDepartments).filter((d) => Number(d.id) !== Number(id));
    DemoStore.saveData(db);
    return true;
  },

  async getClearanceSettings() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/settings/clearance');
    const db = DemoStore.getData();
    return db.clearanceSettings || INITIAL_DEMO_DATA.clearanceSettings;
  },

  async saveClearanceSettings(settings) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/settings/clearance', { method: 'PUT', body: JSON.stringify(settings) });
    }
    const db = DemoStore.getData();
    const nowStr = nowTimestamp();
    db.clearanceSettings = { ...settings, updatedAt: nowStr };
    db.activities.unshift({
      id: Date.now(),
      actor: 'DBU Administrator',
      action: `Updated clearance schedule (${settings.open ? 'Open' : 'Closed'}: ${settings.openAt} to ${settings.closeAt})`,
      status: settings.open ? 'Approved' : 'Rejected',
      time: nowStr
    });
    DemoStore.saveData(db);
    return db.clearanceSettings;
  },

  async getPublicStats() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/public/stats');
    const db = DemoStore.getData();
    return {
      students: db.students.length,
      departments: db.departments.filter((d) => d.active).length,
      requests: db.clearanceRequests.length,
      cleared: db.clearanceRequests.filter((r) => r.overallStatus === 'Fully Cleared').length
    };
  },

  async getStudents() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/students');
    const all = DemoStore.getData().students;
    try {
      const rawUser = localStorage.getItem(API_CONFIG.SESSION_KEY);
      const activeUser = rawUser ? JSON.parse(rawUser) : null;
      if (activeUser && activeUser.role === 'DEPARTMENT_OFFICER' && activeUser.academicDepartmentId) {
        return all.filter(
          (s) =>
            Number(s.departmentId) === Number(activeUser.academicDepartmentId) ||
            (s.department && activeUser.academicDepartmentName && s.department.toLowerCase() === activeUser.academicDepartmentName.toLowerCase())
        );
      }
    } catch {
      // ignore parse error
    }
    return all;
  },

  async getNextAdminStudentId(year = '2019') {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      const res = await this.request(`/students/next-id?year=${encodeURIComponent(year)}`);
      return res.studentId;
    }
    const db = DemoStore.getData();
    const digits = String(year || '2019').replace(/\D/g, '');
    const yy = digits.length >= 2 ? digits.slice(-2) : '19';
    const prefix = `DBU${yy}`;
    let nextSeq = 1;
    db.students.forEach((s) => {
      const sid = String(s.studentId || '').trim().toUpperCase();
      if (sid.startsWith(prefix)) {
        const tail = sid.slice(prefix.length).replace(/\D/g, '');
        if (tail) {
          const val = parseInt(tail, 10);
          if (!Number.isNaN(val) && val >= nextSeq) nextSeq = val + 1;
        }
      }
    });
    const existingSet = new Set(db.students.map((s) => String(s.studentId || '').trim().toUpperCase()));
    let candidate = '';
    do {
      candidate = `${prefix}${String(nextSeq++).padStart(4, '0')}`;
    } while (existingSet.has(candidate));
    return candidate;
  },

  async createStudent(student) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/students', { method: 'POST', body: JSON.stringify(student) });
    const db = DemoStore.getData();
    const finalStudentId = normalizeDbuId(student.studentId);
    const idErr = validateDbuId(finalStudentId, 'Student ID');
    if (idErr) throw new Error(idErr);

    const firstName = student.firstName ? student.firstName.trim() : '';
    const lastName = student.lastName ? student.lastName.trim() : '';
    const fullName = (student.fullName || `${firstName} ${lastName}`).trim();
    if (firstName) {
      const err = validatePersonName(firstName, 'First Name');
      if (err) throw new Error(err);
    }
    if (lastName) {
      const err = validatePersonName(lastName, 'Last Name');
      if (err) throw new Error(err);
    }
    if (fullName) {
      const nameErr = validatePersonName(fullName, 'Full Name');
      if (nameErr) throw new Error(nameErr);
    }

    const emailTrim = (student.email || '').trim();
    if (emailTrim) {
      const emailErr = validateEmail(emailTrim);
      if (emailErr) throw new Error(emailErr);
    }
    const phoneTrim = (student.phone || '').trim();
    if (phoneTrim) {
      const phoneErr = validatePhone(phoneTrim);
      if (phoneErr) throw new Error(phoneErr);
    }
    if (student.program && student.program.trim()) {
      const progErr = validateLettersOnlyText(student.program, 'Program', 2, 150);
      if (progErr) throw new Error(progErr);
    }

    const sid = finalStudentId.toLowerCase();
    const mail = emailTrim.toLowerCase();
    const unameRaw = (student.username || '').trim().toLowerCase();
    if (unameRaw) {
      const unameErr = validateUsername(unameRaw);
      if (unameErr) throw new Error(unameErr);
    }

    if (db.students.some((s) => s.studentId.toLowerCase() === sid)
      || (db.officers || []).some((o) => String(o.staffId || '').toLowerCase() === sid)) {
      throw new Error(`Student ID ${finalStudentId} is already registered. Each student must have a unique DBU ID.`);
    }
    if (mail && db.students.some((s) => (s.email || '').toLowerCase() === mail)) {
      throw new Error(`Email ${emailTrim} is already registered.`);
    }
    if (unameRaw && db.students.some((s) => String(s.username || '').toLowerCase() === unameRaw)) {
      throw new Error(`Username ${unameRaw} is already taken.`);
    }
    const nowStr = nowTimestamp();
    const record = {
      ...student,
      firstName,
      lastName,
      fullName,
      email: emailTrim,
      phone: phoneTrim,
      studentId: finalStudentId,
      username: unameRaw || '',
      id: Date.now(),
      accountStatus: student.accountStatus || 'Active',
      registered: Boolean(student.registered),
      createdAt: student.createdAt || nowStr
    };
    db.students.unshift(record);
    db.activities.unshift({ id: Date.now(), actor: 'DBU Registrar / Admin', action: `Issued Student ID ${record.fullName ? `${record.fullName} (${record.studentId})` : record.studentId}`, status: 'Approved', time: nowStr });
    DemoStore.saveData(db);
    return record;
  },

  async verifyIssuedStudentId(studentId) {
    const finalStudentId = normalizeDbuId(studentId);
    const idErr = validateDbuId(finalStudentId, 'Student ID');
    if (idErr) throw new Error(idErr);
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(`/auth/verify-student-id/${encodeURIComponent(finalStudentId)}`);
    }
    const db = DemoStore.getData();
    const issued = db.students.find((s) => String(s.studentId || '').toUpperCase() === finalStudentId);
    if (!issued) {
      return {
        eligible: false,
        status: 'NOT_ISSUED',
        studentId: finalStudentId,
        message: `Student ID ${finalStudentId} has not been issued by the DBU Administrator. Contact Admin to issue your ID first.`
      };
    }
    if (String(issued.accountStatus || '').toLowerCase() === 'suspended') {
      return {
        eligible: false,
        status: 'SUSPENDED',
        studentId: finalStudentId,
        message: `Student ID ${finalStudentId} is currently suspended. Contact the Registrar.`
      };
    }
    if (issued.registered) {
      return {
        eligible: false,
        status: 'ALREADY_REGISTERED',
        studentId: finalStudentId,
        message: `Student ID ${finalStudentId} is already registered. Please sign in instead.`
      };
    }
    const hasIssuedName = Boolean((issued.firstName && issued.firstName.trim()) || (issued.fullName && issued.fullName.trim()));
    return {
      eligible: true,
      status: 'ELIGIBLE',
      studentId: issued.studentId,
      message: hasIssuedName
        ? 'Verified Admin-issued DBU Student ID. Enter your matching legal name and complete registration.'
        : 'Verified Admin-issued DBU Student ID. Fill in your First Name, Last Name, and details below to register.'
    };
  },

  async registerStudent(payload) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    }
    const finalStudentId = normalizeDbuId(payload.studentId);
    const idErr = validateDbuId(finalStudentId, 'Student ID');
    if (idErr) throw new Error(idErr);

    const db = DemoStore.getData();
    const idx = db.students.findIndex((s) => String(s.studentId || '').toUpperCase() === finalStudentId);
    if (idx === -1) {
      throw new Error(`Student ID ${finalStudentId} has not been issued by the DBU Administrator. Please contact Admin to issue your Student ID first.`);
    }
    const issued = db.students[idx];
    if (String(issued.accountStatus || '').toLowerCase() === 'suspended') {
      throw new Error(`Student ID ${finalStudentId} is currently suspended. Contact the Registrar.`);
    }
    if (issued.registered) {
      throw new Error(`Student ID ${finalStudentId} is already registered. Please sign in instead.`);
    }

    const firstName = String(payload.firstName || '').trim();
    const lastName = String(payload.lastName || '').trim();
    const fullName = String(payload.fullName || `${firstName} ${lastName}`).trim();
    const firstErr = validatePersonName(firstName, 'First Name');
    if (firstErr) throw new Error(firstErr);
    const lastErr = validatePersonName(lastName, 'Last Name');
    if (lastErr) throw new Error(lastErr);

    const issuedFirst = String(issued.firstName || '').trim();
    const issuedLast = String(issued.lastName || '').trim();
    const issuedFull = String(issued.fullName || '').trim();
    const nameMatches = issuedFirst && issuedLast
      ? issuedFirst.toLowerCase() === firstName.toLowerCase() && issuedLast.toLowerCase() === lastName.toLowerCase()
      : !issuedFull || issuedFull.toLowerCase() === fullName.toLowerCase();
    if (!nameMatches) {
      throw new Error(`Entered name does not match the official DBU student record issued for ID ${finalStudentId}.`);
    }

    const emailErr = validateEmail(payload.email);
    if (emailErr) throw new Error(emailErr);
    const phoneErr = validatePhone(payload.phone);
    if (phoneErr) throw new Error(phoneErr);
    const progErr = validateLettersOnlyText(payload.program, 'Program', 2, 150);
    if (progErr) throw new Error(progErr);
    const mail = payload.email.trim().toLowerCase();
    const uname = String(payload.username || mail.split('@')[0] || finalStudentId).trim().toLowerCase();
    const unameErr = validateUsername(uname);
    if (unameErr) throw new Error(unameErr);

    if (db.students.some((s, i) => i !== idx && String(s.email || '').trim().toLowerCase() === mail)) {
      throw new Error(`Email ${payload.email} is already registered.`);
    }
    if (db.students.some((s, i) => i !== idx && String(s.username || '').trim().toLowerCase() === uname)) {
      throw new Error(`Username ${uname} is already taken.`);
    }

    const nowStr = nowTimestamp();
    const updated = {
      ...issued,
      ...payload,
      studentId: finalStudentId,
      firstName,
      lastName,
      fullName,
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      username: uname,
      registered: true,
      updatedAt: nowStr
    };
    db.students[idx] = updated;
    db.activities.unshift({ id: Date.now(), actor: `${updated.fullName} (Student)`, action: `Completed self-registration using Admin-issued ID ${updated.studentId}`, status: 'Approved', time: nowStr });
    DemoStore.saveData(db);
    return updated;
  },

  async updateStudent(id, updates) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(updates) });
    const db = DemoStore.getData();
    const idx = db.students.findIndex((s) => String(s.id) === String(id));
    if (idx === -1) throw new Error('Student not found');
    const nextUpdates = { ...updates };
    if (nextUpdates.studentId !== undefined) {
      const nextSid = normalizeDbuId(nextUpdates.studentId);
      const idErr = validateDbuId(nextSid, 'Student ID');
      if (idErr) throw new Error(idErr);
      if (db.students.some((s) => String(s.id) !== String(id) && s.studentId.toLowerCase() === nextSid.toLowerCase())) {
        throw new Error(`Student ID ${nextSid} already exists.`);
      }
      nextUpdates.studentId = nextSid;
    }
    if (nextUpdates.firstName) {
      const err = validatePersonName(nextUpdates.firstName, 'First Name');
      if (err) throw new Error(err);
    }
    if (nextUpdates.lastName) {
      const err = validatePersonName(nextUpdates.lastName, 'Last Name');
      if (err) throw new Error(err);
    }
    if (nextUpdates.fullName) {
      const err = validatePersonName(nextUpdates.fullName, 'Full Name');
      if (err) throw new Error(err);
    }
    if (nextUpdates.email) {
      const err = validateEmail(nextUpdates.email);
      if (err) throw new Error(err);
    }
    if (nextUpdates.phone) {
      const err = validatePhone(nextUpdates.phone);
      if (err) throw new Error(err);
    }
    db.students[idx] = { ...db.students[idx], ...nextUpdates, updatedAt: nowTimestamp() };
    db.activities.unshift({ id: Date.now(), actor: 'DBU Administrator', action: `Updated student record ${db.students[idx].fullName} (${db.students[idx].studentId})`, status: 'Approved', time: nowTimestamp() });
    DemoStore.saveData(db);
    return db.students[idx];
  },

  async deleteStudent(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/students/${id}`, { method: 'DELETE' });
    const db = DemoStore.getData();
    const target = db.students.find((s) => String(s.id) === String(id));
    db.students = db.students.filter((s) => String(s.id) !== String(id));
    if (target) {
      db.activities.unshift({ id: Date.now(), actor: 'DBU Administrator', action: `Removed student ${target.fullName} (${target.studentId})`, status: 'Rejected', time: nowTimestamp() });
    }
    DemoStore.saveData(db);
    return true;
  },

  async getDepartments() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/departments');
    return DemoStore.getData().departments;
  },

  async saveDepartment(dept) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(dept.id ? `/departments/${dept.id}` : '/departments', { method: dept.id ? 'PUT' : 'POST', body: JSON.stringify(dept) });
    }
    const codeErr = validateCode(dept.code, 'Unit Code', 16);
    if (codeErr) throw new Error(codeErr);
    const nameErr = validateLettersOnlyText(dept.name, 'Unit Name', 2, 150);
    if (nameErr) throw new Error(nameErr);
    const headErr = validatePersonName(dept.headName, 'Department Lead Name', true);
    if (headErr) throw new Error(headErr);
    const emailErr = validateEmail(dept.email);
    if (emailErr) throw new Error(emailErr);

    const db = DemoStore.getData();
    const normalizedCode = dept.code.trim().toUpperCase();
    if (db.departments.some((d) => String(d.id) !== String(dept.id || '') && String(d.code).toUpperCase() === normalizedCode)) {
      throw new Error(`Clearance Unit Code ${normalizedCode} already exists.`);
    }
    const normalized = { ...dept, code: normalizedCode, name: dept.name.trim(), headName: dept.headName.trim(), email: dept.email.trim() };
    if (normalized.id) {
      const idx = db.departments.findIndex((d) => String(d.id) === String(normalized.id));
      if (idx !== -1) db.departments[idx] = { ...db.departments[idx], ...normalized };
    } else {
      db.departments.push({ ...normalized, id: Date.now() });
    }
    DemoStore.saveData(db);
    return normalized;
  },

  async deleteDepartment(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/departments/${id}`, { method: 'DELETE' });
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
      return this.request(officer.id ? `/officers/${officer.id}` : '/officers', { method: officer.id ? 'PUT' : 'POST', body: JSON.stringify(officer) });
    }
    const staffId = normalizeDbuId(officer.staffId);
    const idErr = validateDbuId(staffId, 'Staff ID');
    if (idErr) throw new Error(idErr);
    const nameErr = validatePersonName(officer.fullName, 'Full Name', true);
    if (nameErr) throw new Error(nameErr);
    const emailErr = validateEmail(officer.email);
    if (emailErr) throw new Error(emailErr);
    const phoneErr = validatePhone(officer.phone);
    if (phoneErr) throw new Error(phoneErr);

    const rawUsername = String(officer.username || '').trim().toLowerCase();
    const username = rawUsername || staffId.toLowerCase();
    if (rawUsername) {
      const unameErr = validateUsername(rawUsername);
      if (unameErr) throw new Error(unameErr);
    }
    const rawPassword = String(officer.password || '').trim();
    if (rawPassword && rawPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const db = DemoStore.getData();
    if (db.officers.some((o) => String(o.id) !== String(officer.id || '') && (String(o.staffId).toUpperCase() === staffId || String(o.email).toLowerCase() === officer.email.trim().toLowerCase()))) {
      throw new Error('Officer Staff ID or Email is already registered.');
    }
    if (db.officers.some((o) => String(o.id) !== String(officer.id || '') && String(o.username || o.email.split('@')[0]).toLowerCase() === username)) {
      throw new Error(`Username ${username} is already taken.`);
    }
    const cols = db.colleges || INITIAL_DEMO_DATA.colleges;
    const acDepts = db.academicDepartments || INITIAL_DEMO_DATA.academicDepartments;
    const matchedCol = officer.collegeId ? cols.find((c) => Number(c.id) === Number(officer.collegeId)) : null;
    const matchedAcDept = officer.academicDepartmentId ? acDepts.find((d) => Number(d.id) === Number(officer.academicDepartmentId)) : null;
    const enriched = {
      ...officer,
      staffId,
      username,
      fullName: officer.fullName.trim(),
      email: officer.email.trim(),
      phone: officer.phone.trim(),
      collegeId: matchedCol ? matchedCol.id : officer.collegeId || null,
      collegeName: matchedCol ? matchedCol.name : officer.collegeName || '',
      academicDepartmentId: matchedAcDept ? matchedAcDept.id : officer.academicDepartmentId || null,
      academicDepartmentName: matchedAcDept ? matchedAcDept.name : officer.academicDepartmentName || '',
      departmentId: matchedAcDept && (!officer.departmentId || Number(officer.departmentId) === 0) ? matchedAcDept.id : Number(officer.departmentId || 0),
      departmentName: matchedAcDept && (!officer.departmentName || officer.departmentName === 'Department') ? matchedAcDept.name : officer.departmentName
    };
    if (rawPassword) {
      enriched.password = rawPassword;
    } else if (!enriched.id) {
      enriched.password = 'Officer@2026';
    } else {
      delete enriched.password;
    }
    const nowStr = nowTimestamp();
    if (enriched.id) {
      const idx = db.officers.findIndex((o) => String(o.id) === String(enriched.id));
      if (idx !== -1) db.officers[idx] = { ...db.officers[idx], ...enriched, updatedAt: nowStr };
      db.activities.unshift({ id: Date.now(), actor: 'DBU Administrator', action: `Updated officer ${enriched.fullName} (${enriched.staffId})`, status: 'Approved', time: nowStr });
    } else {
      const created = { ...enriched, id: Date.now(), role: 'DEPARTMENT_OFFICER', createdAt: nowStr };
      db.officers.unshift(created);
      db.activities.unshift({ id: Date.now(), actor: 'DBU Administrator', action: `Registered officer ${created.fullName} (${created.staffId})`, status: 'Approved', time: nowStr });
      return created;
    }
    DemoStore.saveData(db);
    return enriched;
  },

  async getClearanceRequests() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/clearances');
    const all = DemoStore.getData().clearanceRequests;
    try {
      const rawUser = localStorage.getItem(API_CONFIG.SESSION_KEY);
      const activeUser = rawUser ? JSON.parse(rawUser) : null;
      if (activeUser && activeUser.role === 'DEPARTMENT_OFFICER') {
        if (activeUser.academicDepartmentId) {
          return all.filter(
            (r) =>
              Number(r.departmentId) === Number(activeUser.academicDepartmentId) ||
              (r.departmentName && activeUser.academicDepartmentName && r.departmentName.toLowerCase() === activeUser.academicDepartmentName.toLowerCase())
          );
        }
        return all.filter((r) => r.departmentReviews.some((d) => Number(d.departmentId) === Number(activeUser.departmentId)));
      }
    } catch {
      // ignore parse error
    }
    return all;
  },

  async getStudentClearance(studentIdOrRef) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/student/${studentIdOrRef}`);
    const db = DemoStore.getData();
    const query = String(studentIdOrRef || '').trim().toLowerCase().replace(/\//g, '-');
    return db.clearanceRequests.find((c) => c.studentId.toLowerCase() === query || c.referenceNo.toLowerCase() === query) || null;
  },

  async getClearanceCertificate(requestId) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/${requestId}/certificate`);
    const db = DemoStore.getData();
    const record = db.clearanceRequests.find((c) => String(c.id) === String(requestId));
    if (!record) throw new Error('Clearance request not found.');
    const reviews = Array.isArray(record.departmentReviews) ? record.departmentReviews : [];
    const allApproved =
      record.overallStatus === 'Fully Cleared' &&
      reviews.length > 0 &&
      reviews.every((r) => r.status === 'Approved');
    if (!allApproved) {
      throw new Error('Certificate cannot be downloaded until all required departments have approved your clearance.');
    }
    return record;
  },

  async verifyCertificate(certificateNo) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/verify/${certificateNo}`);
    const db = DemoStore.getData();
    const q = String(certificateNo || '').trim().toLowerCase();
    return db.clearanceRequests.find((c) => c.overallStatus === 'Fully Cleared' && ((c.certificateNo && c.certificateNo.toLowerCase() === q) || c.referenceNo.toLowerCase() === q)) || null;
  },

  async submitClearanceRequest(payload) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/clearances', { method: 'POST', body: JSON.stringify(payload) });
    const db = DemoStore.getData();
    const settings = db.clearanceSettings || INITIAL_DEMO_DATA.clearanceSettings;
    if (settings) {
      if (!settings.open) {
        throw new Error('Clearance submission is currently closed by the Administrator.');
      }
      const nowMs = Date.now();
      if (settings.openAt && nowMs < new Date(settings.openAt).getTime()) {
        throw new Error(`Clearance submission opens on ${settings.openAt.replace('T', ' ')}.`);
      }
      if (settings.closeAt && nowMs > new Date(settings.closeAt).getTime()) {
        throw new Error(`Clearance submission deadline passed on ${settings.closeAt.replace('T', ' ')}.`);
      }
    }
    const activeDepts = db.departments.filter((d) => d.active && d.required);
    const stu = db.students.find((s) => s.studentId.toLowerCase() === String(payload.studentId || '').toLowerCase());
    const acDepts = db.academicDepartments || INITIAL_DEMO_DATA.academicDepartments;
    const cols = db.colleges || INITIAL_DEMO_DATA.colleges;
    const resolvedCollegeId = stu?.collegeId || payload.collegeId || cols.find((c) => c.name === (stu?.faculty || payload.faculty))?.id || null;
    const resolvedDeptName = stu?.department || payload.departmentName || '';
    const resolvedDeptId = stu?.departmentId || payload.departmentId || acDepts.find((d) => d.name.toLowerCase() === resolvedDeptName.toLowerCase())?.id || null;

    const assignedOfficer = (db.officers || []).find(
      (o) =>
        o.status === 'Active' &&
        ((resolvedDeptId && Number(o.academicDepartmentId) === Number(resolvedDeptId)) ||
          (resolvedDeptName && o.academicDepartmentName && o.academicDepartmentName.toLowerCase() === resolvedDeptName.toLowerCase())) &&
        (!resolvedCollegeId || !o.collegeId || Number(o.collegeId) === Number(resolvedCollegeId))
    );

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newId = Math.floor(5000 + Math.random() * 4000);
    const unitReviews = activeDepts.map((dept) => ({
      departmentId: dept.id,
      departmentName: dept.name,
      status: 'Pending',
      officerName: dept.headName,
      reviewedAt: null,
      comment: 'Waiting for department review.'
    }));

    if (assignedOfficer && resolvedDeptId) {
      unitReviews.unshift({
        departmentId: resolvedDeptId,
        departmentName: `${resolvedDeptName || 'Academic'} Department`,
        status: 'Pending',
        officerName: assignedOfficer.fullName,
        reviewedAt: null,
        comment: `Automatically routed to ${assignedOfficer.fullName}.`
      });
      db.notifications.unshift({
        id: Date.now() + 3,
        studentId: assignedOfficer.staffId,
        title: 'New Department Clearance Assigned',
        message: `${stu?.fullName || payload.studentName} (${stu?.studentId || payload.studentId}) submitted ${payload.reason}.`,
        type: 'Pending',
        createdAt: nowStr,
        read: false
      });
    } else if (resolvedDeptName) {
      db.activities.unshift({
        id: Date.now() + 1,
        actor: 'Clearance Routing Alert',
        action: `No active Department Officer assigned to ${resolvedDeptName} (${stu?.faculty || payload.faculty}) for CLR-2026-${newId}`,
        status: 'Rejected',
        time: nowStr
      });
      db.notifications.unshift({
        id: Date.now() + 2,
        studentId: 'ADMIN',
        title: 'Unassigned Department Alert',
        message: `No active officer assigned to ${resolvedDeptName} (${stu?.faculty || payload.faculty}). Please assign an officer.`,
        type: 'Rejected',
        createdAt: nowStr,
        read: false
      });
    }

    const record = {
      id: newId,
      referenceNo: `CLR-2026-${newId}`,
      studentId: stu?.studentId || payload.studentId,
      studentName: stu?.fullName || payload.studentName,
      program: stu?.program || payload.program,
      faculty: stu?.faculty || payload.faculty,
      collegeId: resolvedCollegeId,
      departmentId: resolvedDeptId,
      departmentName: resolvedDeptName,
      assignedOfficerId: assignedOfficer ? assignedOfficer.id : null,
      assignedOfficerName: assignedOfficer ? assignedOfficer.fullName : null,
      reason: payload.reason,
      academicSession: payload.academicSession,
      submittedAt: nowStr,
      notes: payload.notes || '',
      overallStatus: 'Pending',
      departmentReviews: unitReviews
    };
    const idx = db.clearanceRequests.findIndex((c) => c.studentId === record.studentId);
    if (idx !== -1) db.clearanceRequests[idx] = record;
    else db.clearanceRequests.unshift(record);
    db.activities.unshift({ id: Date.now(), actor: `${record.studentName} (Student)`, action: `Submitted ${payload.reason} request ${record.referenceNo}`, status: 'Pending', time: nowStr });
    db.notifications.unshift({ id: Date.now(), studentId: record.studentId, title: 'Clearance Request Submitted', message: `Your request ${record.referenceNo} has been routed to DBU clearance departments.`, type: 'Pending', createdAt: nowStr, read: false });
    DemoStore.saveData(db);
    return record;
  },

  async reviewDepartmentClearance({ requestId, departmentId, status, comment, officerName }) {
    if (status === 'Rejected' && !String(comment || '').trim()) {
      throw new Error('Rejection reason is required.');
    }
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/${requestId}/review`, { method: 'PATCH', body: JSON.stringify({ departmentId, status, comment, officerName }) });
    const db = DemoStore.getData();
    const reqItem = db.clearanceRequests.find((r) => String(r.id) === String(requestId));
    if (!reqItem) throw new Error('Clearance request not found');
    try {
      const rawUser = localStorage.getItem(API_CONFIG.SESSION_KEY);
      const activeUser = rawUser ? JSON.parse(rawUser) : null;
      if (activeUser && activeUser.role === 'DEPARTMENT_OFFICER') {
        const expectedDeptId = activeUser.academicDepartmentId || activeUser.departmentId;
        if (Number(expectedDeptId) !== Number(departmentId)) {
          throw new Error('Access denied: you can only process requests for your assigned department.');
        }
        if (activeUser.academicDepartmentId && Number(reqItem.departmentId) !== Number(activeUser.academicDepartmentId)) {
          throw new Error('Access denied: this clearance request belongs to another department.');
        }
      }
    } catch (e) {
      if (e.message && e.message.startsWith('Access denied')) throw e;
    }
    const review = reqItem.departmentReviews.find((d) => Number(d.departmentId) === Number(departmentId));
    if (!review) throw new Error('Department step not found');
    if (status === 'Approved') {
      const resolved = new Set(['Returned', 'Paid', 'Settled', 'Cleared']);
      const unreturned = (db.lentMaterials || []).filter(
        (m) => Number(m.departmentId) === Number(departmentId) && m.studentId.toLowerCase() === reqItem.studentId.toLowerCase() && !resolved.has(m.status)
      );
      if (unreturned.length) {
        throw new Error(`Cannot approve: student has unresolved obligation (${unreturned.map((u) => u.itemName).join(', ')})`);
      }
    }
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    review.status = status;
    review.comment = comment;
    review.officerName = officerName || review.officerName;
    review.reviewedAt = nowStr;
    reqItem.overallStatus = computeOverallClearanceStatus(reqItem.departmentReviews);
    if (reqItem.overallStatus === 'Fully Cleared') {
      reqItem.completedAt = nowStr;
      if (!reqItem.certificateNo) {
        reqItem.certificateNo = `DBU-CERT-2026-${reqItem.studentId.replace(/[^0-9]/g, '').slice(-4)}`;
      }
      db.notifications.unshift({
        id: Date.now() + 5,
        studentId: reqItem.studentId,
        title: 'Final Clearance Granted',
        message: `All required departments approved your clearance (${reqItem.referenceNo}). Certificate ${reqItem.certificateNo} is ready.`,
        type: 'Fully Cleared',
        createdAt: nowStr,
        read: false
      });
    }
    db.activities.unshift({ id: Date.now(), actor: `${review.officerName} (${review.departmentName})`, action: `${status} clearance for ${reqItem.studentName} (${reqItem.studentId})`, status, time: nowStr });
    db.notifications.unshift({ id: Date.now(), studentId: reqItem.studentId, title: `${review.departmentName} ${status}`, message: comment, type: status, createdAt: nowStr, read: false });
    DemoStore.saveData(db);
    return reqItem;
  },

  async resubmitRejectedStep(requestId, departmentId, studentNote) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/clearances/${requestId}/resubmit`, { method: 'PATCH', body: JSON.stringify({ departmentId, studentNote }) });
    const db = DemoStore.getData();
    const reqItem = db.clearanceRequests.find((r) => String(r.id) === String(requestId));
    const review = reqItem?.departmentReviews.find((d) => Number(d.departmentId) === Number(departmentId));
    if (!review) throw new Error('Department step not found');
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    review.status = 'Pending';
    review.comment = studentNote ? `Student resubmitted: ${studentNote}` : 'Student resolved issue and requested re-review.';
    review.reviewedAt = null;
    reqItem.overallStatus = computeOverallClearanceStatus(reqItem.departmentReviews);
    db.activities.unshift({ id: Date.now(), actor: `${reqItem.studentName} (Student)`, action: `Resubmitted ${review.departmentName} step (${reqItem.referenceNo})`, status: 'Pending', time: nowStr });
    DemoStore.saveData(db);
    return reqItem;
  },

  async getNotifications(studentId) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/notifications?studentId=${studentId}`);
    const db = DemoStore.getData();
    return studentId ? db.notifications.filter((n) => n.studentId === studentId) : db.notifications;
  },

  async markNotificationRead(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/notifications/${id}/read`, { method: 'PATCH' });
    const db = DemoStore.getData();
    const item = db.notifications.find((n) => String(n.id) === String(id));
    if (item) item.read = true;
    DemoStore.saveData(db);
    return true;
  },

  async markAllNotificationsRead(studentId) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/notifications/read-all', { method: 'PATCH' });
    const db = DemoStore.getData();
    db.notifications.forEach((n) => { if (!studentId || n.studentId === studentId) n.read = true; });
    DemoStore.saveData(db);
    return true;
  },

  async getActivities() {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request('/reports/activities');
    return DemoStore.getData().activities;
  },

  // --- Department / Librarian Materials Lent CRUD & Central Upload ---
  async getLentMaterials(departmentId = null) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(departmentId ? `/materials?departmentId=${departmentId}` : '/materials');
    }
    const list = DemoStore.getData().lentMaterials || [];
    return departmentId ? list.filter((m) => Number(m.departmentId) === Number(departmentId)) : list;
  },

  async saveLentMaterial(item) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request(item.id ? `/materials/${item.id}` : '/materials', {
        method: item.id ? 'PUT' : 'POST',
        body: JSON.stringify(item)
      });
    }
    const db = DemoStore.getData();
    db.lentMaterials = db.lentMaterials || [];
    if (item.id) {
      const idx = db.lentMaterials.findIndex((m) => String(m.id) === String(item.id));
      if (idx !== -1) db.lentMaterials[idx] = { ...db.lentMaterials[idx], ...item };
    } else {
      db.lentMaterials.unshift({ ...item, id: Date.now(), syncedToCentral: false });
    }
    DemoStore.saveData(db);
    return item;
  },

  async deleteLentMaterial(id) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) return this.request(`/materials/${id}`, { method: 'DELETE' });
    const db = DemoStore.getData();
    db.lentMaterials = (db.lentMaterials || []).filter((m) => String(m.id) !== String(id));
    DemoStore.saveData(db);
    return true;
  },

  async uploadLentMaterialsToCentral(departmentId, importedRows = []) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/materials/upload-central', {
        method: 'POST',
        body: JSON.stringify({ departmentId, items: importedRows })
      });
    }
    const db = DemoStore.getData();
    db.lentMaterials = db.lentMaterials || [];
    let count = 0;
    db.lentMaterials.forEach((m) => {
      if (Number(m.departmentId) === Number(departmentId) && !m.syncedToCentral) {
        m.syncedToCentral = true;
        count++;
      }
    });
    importedRows.forEach((row) => {
      db.lentMaterials.unshift({ ...row, id: Date.now() + Math.random(), departmentId, syncedToCentral: true });
      count++;
    });
    db.activities.unshift({
      id: Date.now(),
      actor: `Department #${departmentId}`,
      action: `Uploaded ${count} lent material record(s) to central database`,
      status: 'Approved',
      time: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
    DemoStore.saveData(db);
    return count;
  },

  async changePassword({ email, currentPassword, newPassword }) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ email, currentPassword, newPassword })
      });
    }
    return { success: true };
  },

  async recoverPassword({ emailOrId }) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/auth/recover-password', {
        method: 'POST',
        body: JSON.stringify({ emailOrId })
      });
    }
    return { sentTo: emailOrId, resetCode: 'DBU-8421' };
  },

  async adminResetPassword({ identifierOrEmail, newPassword }) {
    if (!API_CONFIG.USE_LOCAL_DEMO_DATA) {
      return this.request('/auth/admin/reset-password', {
        method: 'POST',
        body: JSON.stringify({ identifierOrEmail, newPassword })
      });
    }
    const db = DemoStore.getData();
    const key = String(identifierOrEmail || '').trim().toLowerCase();
    let updatedActor = null;

    const sIdx = db.students.findIndex(
      (s) => s.studentId.toLowerCase() === key || (s.email || '').toLowerCase() === key || (s.username || '').toLowerCase() === key
    );
    if (sIdx !== -1) {
      db.students[sIdx] = { ...db.students[sIdx], password: newPassword };
      updatedActor = { identifier: db.students[sIdx].studentId, fullName: db.students[sIdx].fullName };
    }

    if (!updatedActor) {
      const oIdx = db.officers.findIndex(
        (o) => o.staffId.toLowerCase() === key || o.email.toLowerCase() === key || (o.username || '').toLowerCase() === key
      );
      if (oIdx !== -1) {
        db.officers[oIdx] = { ...db.officers[oIdx], password: newPassword };
        updatedActor = { identifier: db.officers[oIdx].staffId, fullName: db.officers[oIdx].fullName };
      }
    }

    if (!updatedActor) {
      throw new Error(`No actor account found for ${identifierOrEmail}`);
    }

    db.activities.unshift({
      id: Date.now(),
      actor: 'DBU Administrator',
      action: `Reset forgotten password for ${updatedActor.fullName} (${updatedActor.identifier})`,
      status: 'Approved',
      time: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
    DemoStore.saveData(db);
    return { success: true, ...updatedActor };
  }
};
