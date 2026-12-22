-- Debre Berhan University (DBU) Student Clearance Management System
-- PostgreSQL / Supabase Reference Schema (Hibernate ddl-auto=update manages tables automatically)

CREATE TABLE IF NOT EXISTS colleges (
  college_id BIGSERIAL PRIMARY KEY,
  college_name VARCHAR(180) NOT NULL UNIQUE,
  description VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS academic_departments (
  department_id BIGSERIAL PRIMARY KEY,
  department_name VARCHAR(180) NOT NULL,
  college_id BIGINT NOT NULL,
  CONSTRAINT fk_acad_dept_college FOREIGN KEY (college_id) REFERENCES colleges(college_id) ON DELETE CASCADE,
  CONSTRAINT uk_acad_dept_college_name UNIQUE (college_id, department_name)
);

CREATE TABLE IF NOT EXISTS user_accounts (
  id BIGSERIAL PRIMARY KEY,
  identifier VARCHAR(64) NOT NULL UNIQUE,
  username VARCHAR(80) UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(40) NOT NULL,
  college_id BIGINT NULL,
  college_name VARCHAR(150) NULL,
  academic_department_id BIGINT NULL,
  academic_department_name VARCHAR(150) NULL,
  department_id BIGINT NULL,
  department_name VARCHAR(150) NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS departments (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(16) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  head_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  location VARCHAR(200) NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  description VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS students (
  id BIGSERIAL PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL UNIQUE,
  first_name VARCHAR(80),
  last_name VARCHAR(80),
  full_name VARCHAR(160) NOT NULL,
  sex VARCHAR(16),
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(50),
  college_id BIGINT NULL,
  department_id BIGINT NULL,
  faculty VARCHAR(150),
  department VARCHAR(150),
  program VARCHAR(150),
  class_year VARCHAR(60),
  academic_year VARCHAR(60),
  study_academic_year VARCHAR(30),
  graduation_class VARCHAR(16),
  address VARCHAR(255),
  emergency_contact VARCHAR(160),
  account_status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS department_officers (
  id BIGSERIAL PRIMARY KEY,
  staff_id VARCHAR(50) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  college_id BIGINT NULL,
  college_name VARCHAR(150) NULL,
  academic_department_id BIGINT NULL,
  academic_department_name VARCHAR(150) NULL,
  department_id BIGINT NOT NULL,
  department_name VARCHAR(150) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'DEPARTMENT_OFFICER',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  phone VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS clearance_requests (
  id BIGSERIAL PRIMARY KEY,
  reference_no VARCHAR(60) NOT NULL UNIQUE,
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(160) NOT NULL,
  college_id BIGINT NULL,
  department_id BIGINT NULL,
  department_name VARCHAR(150),
  assigned_officer_id BIGINT NULL,
  assigned_officer_name VARCHAR(150),
  program VARCHAR(150),
  faculty VARCHAR(150),
  reason VARCHAR(120) NOT NULL,
  academic_session VARCHAR(40),
  submitted_at VARCHAR(40),
  completed_at VARCHAR(40),
  notes VARCHAR(1000),
  overall_status VARCHAR(40) NOT NULL DEFAULT 'Pending',
  certificate_no VARCHAR(80),
  registrar_archived BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS department_reviews (
  id BIGSERIAL PRIMARY KEY,
  clearance_request_id BIGINT NOT NULL,
  department_id BIGINT NOT NULL,
  department_name VARCHAR(150) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  officer_name VARCHAR(150),
  reviewed_at VARCHAR(40),
  comment VARCHAR(1000),
  CONSTRAINT fk_review_request FOREIGN KEY (clearance_request_id) REFERENCES clearance_requests(id) ON DELETE CASCADE,
  CONSTRAINT uk_review_request_dept UNIQUE (clearance_request_id, department_id)
);

CREATE TABLE IF NOT EXISTS lent_materials (
  id BIGSERIAL PRIMARY KEY,
  department_id BIGINT NOT NULL,
  department_name VARCHAR(150) NOT NULL,
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(160) NOT NULL,
  item_code VARCHAR(60) NOT NULL,
  item_name VARCHAR(200) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  lent_date VARCHAR(30),
  status VARCHAR(30) NOT NULL DEFAULT 'Unreturned',
  synced_to_central BOOLEAN NOT NULL DEFAULT FALSE,
  notes VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  type VARCHAR(30) NOT NULL,
  created_at VARCHAR(40),
  is_read BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGSERIAL PRIMARY KEY,
  actor VARCHAR(160) NOT NULL,
  action VARCHAR(500) NOT NULL,
  status VARCHAR(30) NOT NULL,
  time VARCHAR(40)
);

CREATE TABLE IF NOT EXISTS clearance_settings (
  id BIGSERIAL PRIMARY KEY,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  open_at VARCHAR(40),
  close_at VARCHAR(40),
  academic_session VARCHAR(40) DEFAULT '2025/2026',
  notice VARCHAR(500),
  updated_at VARCHAR(40)
);
