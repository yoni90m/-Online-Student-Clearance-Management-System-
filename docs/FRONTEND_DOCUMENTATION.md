# Debre Berhan University (DBU) — Student Clearance Management System Documentation (Frontend & Full-Stack Guide)

This document describes the architecture, modules, routing, validation, testing, and deployment of the **DBU Student Clearance Management System (`DBU Clear`)**, with a dedicated deep dive into the **React frontend** (`react-app/`).

---

## 1. Project Overview & Full-Stack Architecture

`DBU Clear` digitizes the Debre Berhan University student clearance workflow across **Students**, **Department Officers** (Academic Departments + Campus Clearance Units such as Library, Finance, Registrar, Dormitory, ICT, Cafeteria, Book Store), and **Administrators**.

```mermaid
flowchart LR
    U["Browser (Student / Officer / Admin)"] -->|"HTTP / HTTPS"| SB["Spring Boot 3.4.5 (:8080)"]
    SB -->|"Static SPA (classpath:/static/)"| FE["React 18 + Vite Production Bundle"]
    FE -->|"REST JSON + JWT (/api/v1/*)"| API["Spring Boot REST Controllers & Security"]
    API -->|"JDBC / HikariCP (SSL)"| DB[("Supabase PostgreSQL 17")]
```

### Stack Summary
- **Frontend (`react-app/`):** React `18.3.1`, React Router `6.28.0`, Bootstrap `5.3.3`, React-Bootstrap `2.10.4`, Font Awesome Free `6.5.2`, Vite `5.4.11`, ESLint `9.15.0`, Vitest `2.1.8`, React Testing Library `16.0.1`.
- **Backend (`backend/`):** Java 21, Spring Boot `3.4.5` (Web, Data JPA, Security, Validation), JJWT `0.12.6`, BCrypt password hashing, JUnit 5 + Mockito + MockMvc.
- **Database:** Supabase PostgreSQL (`schema.sql` with Row-Level Security enabled and `anon`/`authenticated` PostgREST access revoked; Spring Boot connects via JDBC).
- **Container & CI/CD:** Multi-stage `Dockerfile` (builds React into Spring Boot's static folder), `docker-compose.yml`, `render.yaml`, and GitHub Actions (`.github/workflows/ci-cd.yml`).
- *(Note: A standalone legacy static HTML/CSS/JS version also exists in the repository root `index.html`, `pages/`, `css/`, `js/`, `components/`.)*

---

## 2. Frontend Directory Structure (`react-app/`)

```text
react-app/
├── index.html                  # SPA HTML entry point
├── package.json                # Dependencies & npm scripts (dev, build, preview, test, lint)
├── vite.config.js              # Vite config (React plugin, dev port 5173)
├── vitest.config.js            # Vitest config (jsdom environment, ./src/setupTests.js)
├── eslint.config.js            # ESLint flat config (React plugin + test/browser globals)
├── nginx.conf                  # Optional Nginx reverse proxy config for /api/ -> :8080
├── vercel.json                 # SPA rewrite fallback to /index.html for Vercel
├── public/                     # Static assets (DBU crest logo, campus hero photos)
└── src/
    ├── main.jsx                # Mounts React 18 <BrowserRouter><App /></BrowserRouter>
    ├── App.jsx                 # Route definitions & role-based <ProtectedRoute> wrappers
    ├── setupTests.js           # @testing-library/jest-dom setup for Vitest
    ├── styles/
    │   └── theme.css           # DBU Navy (#0F2942), Gold (#facc15), Light Blue theme & print styles
    ├── context/
    │   └── AuthContext.jsx     # Session state, JWT storage, login/logout, toast notifications
    ├── services/
    │   └── api.js              # ApiService (REST client + DemoStore localStorage fallback)
    ├── utils/
    │   └── validation.js       # Shared input validators (DBU ID, letters-only names, email, phone, etc.)
    ├── components/
    │   ├── DashboardLayout.jsx # Responsive sidebar, top bar, search, notifications & role menus
    │   ├── ProtectedRoute.jsx  # Auth + RBAC route guard
    │   ├── StatusBadge.jsx     # Tooltip-enabled clearance status pills
    │   ├── ClearanceChart.jsx  # Pure SVG donut chart for clearance breakdown
    │   └── RightModuleDrawer.jsx # Quick module drawer accessible from the landing navbar
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── ProfilePage.jsx
    │   ├── SettingsPage.jsx
    │   ├── auth/
    │   │   ├── LoginPage.jsx
    │   │   └── RegisterPage.jsx
    │   ├── admin/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── ManageStudents.jsx
    │   │   ├── ManageDepartments.jsx
    │   │   ├── ManageOfficers.jsx
    │   │   ├── ClearanceRequests.jsx
    │   │   └── ReportsPage.jsx
    │   ├── student/
    │   │   ├── StudentDashboard.jsx
    │   │   ├── StudentProfile.jsx
    │   │   ├── SubmitClearance.jsx
    │   │   ├── ClearanceStatus.jsx
    │   │   └── NotificationsPage.jsx
    │   └── department/
    │       ├── OfficerDashboard.jsx
    │       ├── StudentRequests.jsx
    │       ├── ApproveClearance.jsx
    │       ├── LentMaterials.jsx
    │       └── ProcessedHistory.jsx
    └── tests/
        └── clearance.test.jsx  # Vitest component & validation tests
```

---

## 3. Application Entry, Routing & Access Control

### Entry Point (`src/main.jsx`)
- Imports Bootstrap CSS (`bootstrap/dist/css/bootstrap.min.css`), Font Awesome (`@fortawesome/fontawesome-free/css/all.min.css`), and custom DBU styles (`src/styles/theme.css`).
- Wraps `<App />` in `BrowserRouter` inside `React.StrictMode`.

### Route Map (`src/App.jsx`)
All authenticated pages are wrapped with `<ProtectedRoute allowedRoles={[...]}>`:

| Access Level | Route | Component | Purpose |
| :--- | :--- | :--- | :--- |
| Public | `/` | `HomePage` | Hero carousel, live public stats, workflow overview |
| Public | `/login` | `LoginPage` | Sign in with Actor ID, username, or email + password recovery modal |
| Public | `/register` | `RegisterPage` | Student self-registration with strict validation & manual DBU ID |
| `ADMIN` | `/admin/dashboard` | `AdminDashboard` | University-wide KPIs, SVG donut chart, activity feed |
| `ADMIN` | `/admin/students` | `ManageStudents` | Student CRUD, search, college filter, password reset |
| `ADMIN` | `/admin/departments` | `ManageDepartments` | Manage Colleges, Academic Departments & Clearance Units |
| `ADMIN` | `/admin/officers` | `ManageOfficers` | Assign & manage Department Officers + reset passwords |
| `ADMIN` | `/admin/requests` | `ClearanceRequests` | Inspect all clearance requests across DBU |
| `ADMIN` | `/admin/reports` | `ReportsPage` | Approval rates, printable reports, CSV export |
| `ADMIN` | `/admin/profile` | `ProfilePage` | View/edit Admin profile & avatar |
| `ADMIN` | `/admin/settings` | `SettingsPage` | Clearance submission window schedule & password settings |
| `STUDENT` | `/student/dashboard` | `StudentDashboard` | Student progress overview & unit remarks |
| `STUDENT` | `/student/request` | `SubmitClearance` | Submit clearance request (enforces open/close schedule) |
| `STUDENT` | `/student/status` | `ClearanceStatus` | Track approvals, resubmit rejected steps, print certificate |
| `STUDENT` | `/student/notifications` | `NotificationsPage` | View approval/rejection alerts |
| `STUDENT` | `/student/profile` | `StudentProfile` | Wraps `ProfilePage` for student details & contact updates |
| `STUDENT` | `/student/settings` | `SettingsPage` | Password & account settings |
| `DEPARTMENT_OFFICER` | `/department/dashboard` | `OfficerDashboard` | Officer queue & department summary |
| `DEPARTMENT_OFFICER` | `/department/requests` | `StudentRequests` | Filter queue, inspect student details, batch actions |
| `DEPARTMENT_OFFICER` | `/department/approve` | `ApproveClearance` | Approve or reject clearance steps (with rejection comment) |
| `DEPARTMENT_OFFICER` | `/department/materials` | `LentMaterials` | Lent items CRUD, CSV import, Central DB sync & CSV report |
| `DEPARTMENT_OFFICER` | `/department/history` | `ProcessedHistory` | Audit previously processed clearance steps |
| `DEPARTMENT_OFFICER` | `/department/notifications` | `NotificationsPage` | Department officer alerts |
| `DEPARTMENT_OFFICER` | `/department/profile` | `ProfilePage` | View/edit officer profile |
| `DEPARTMENT_OFFICER` | `/department/settings` | `SettingsPage` | Password & account settings |
| Fallback | `*` | `<Navigate to="/" replace />` | Redirects unknown paths to home |

### Authentication & RBAC (`src/context/AuthContext.jsx` & `src/components/ProtectedRoute.jsx`)
- **Session Storage:** Stores active user JSON under `dbu_clear_active_user` and JWT token under `dbu_clear_jwt_token` in `localStorage`.
- **`ProtectedRoute`:**
  - Redirects unauthenticated users (`!user || !token`) to `/login`.
  - Redirects authenticated users visiting another role's route back to their own role dashboard (`/admin/dashboard`, `/student/dashboard`, or `/department/dashboard`).
- **`AuthProvider`:** Provides `user`, `login`, `logout`, `setSession`, `ensureRole`, `resetDemoData`, and `showToast(message, variant)`.

---

## 4. Core Reusable Components

- **`DashboardLayout` (`src/components/DashboardLayout.jsx`):**
  - Renders the collapsible left sidebar (auto-opens on `>= 992px`, closes on `Escape` or mobile navigation), sticky top bar with optional search input, notification badge counter, user dropdown, and clearance schedule status.
  - Dynamically customizes the Department Officer sidebar label/icon based on their assigned unit (e.g., *Borrowed Books & Fines* for Library, *Room Keys & Property* for Dormitory, *Fee & Payment Records* for Finance).
- **`StatusBadge` (`src/components/StatusBadge.jsx`):**
  - Displays color-coded status pills with Bootstrap tooltips for `Pending`, `Approved`, `Rejected`, and `Fully Cleared`.
- **`ClearanceChart` (`src/components/ClearanceChart.jsx`):**
  - Renders a responsive SVG donut chart with cleared percentage and counts for `Fully Cleared`, `Pending`, and `Rejected` requests without external charting libraries.
- **`RightModuleDrawer` (`src/components/RightModuleDrawer.jsx`):**
  - Off-canvas navigation drawer used on `HomePage` for role-aware quick links.

---

## 5. API Client & Dual Runtime Modes (`src/services/api.js`)

`ApiService` supports two runtime modes controlled by Vite environment variables:

```js
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  USE_LOCAL_DEMO_DATA: import.meta.env.VITE_USE_LOCAL_DEMO_DATA !== undefined
    ? import.meta.env.VITE_USE_LOCAL_DEMO_DATA === 'true'
    : true,
  STORAGE_KEY: 'dbu_clear_demo_db_v9',
  TOKEN_KEY: 'dbu_clear_jwt_token',
  SESSION_KEY: 'dbu_clear_active_user'
};
```

1. **Production / Connected Backend Mode (`VITE_USE_LOCAL_DEMO_DATA=false`):**
   - Automatically used in `Dockerfile` and `.github/workflows/ci-cd.yml` with `VITE_API_BASE_URL=/api/v1`.
   - Sends `Authorization: Bearer <token>` on requests, clears session on `401`, and throws backend error messages parsed from JSON (`err.message`, guaranteed by Spring Boot's `GlobalExceptionHandler`).
2. **Local Demo Mode (`VITE_USE_LOCAL_DEMO_DATA=true`):**
   - Default when running `npm.cmd run dev` without env overrides; persists sample DBU data in `localStorage` (`DemoStore`) and enforces the same frontend validation rules.

---

## 6. Input Validation Rules (`src/utils/validation.js` & Backend Mirror)

Validation runs **both on the frontend** (live `onChange` when invalid characters appear, `onBlur`, and `onSubmit` with inline `isInvalid` feedback + red `<Alert>` banner) **and on the backend** (`ValidationHelper.java` + `GlobalExceptionHandler.java`):

| Field | Rule | Example Valid | Rejected Examples |
| :--- | :--- | :--- | :--- |
| **Student ID / Staff ID** | Manual entry required (`^DBU\d{6,8}$`); strictly unique (`409` if duplicate) | `DBU1501580`, `DBU190001` | `12345`, `STU1501580`, duplicate ID |
| **First / Last / Full Name** | Alphabetic letters only (`validatePersonName`, no digits or invalid symbols) | `Selamawit`, `Tadesse` | `Abebe123`, `12345`, `@@@` |
| **Program / College / Dept / Unit Name / Purpose** | Letters-only text (`validateLettersOnlyText`, no digits) | `B.Sc. Software Engineering` | `Software123`, `12345` |
| **Username** | 3–50 chars (`[A-Za-z0-9._-]`), must contain at least one letter, unique | `abebe.kebede` | `12345`, `ab` |
| **Email** | Valid email format, unique across students/users | `name@student.dbu.edu.et` | `invalid-email` |
| **Phone** | 9–15 digits (`+`, digits, spaces, `-`, `()`) | `+251 91 234 5678` | `abc`, `12345` |
| **Unit / Item Code** | 2–16 (Unit) or 2–60 (Item) uppercase letters/digits/hyphens | `LIB`, `LIB-BK-104` | `A`, `@#$` |
| **Password** | Minimum 6 characters (+ confirm match on registration/reset) | `Student@2026` | `12345` |

---

## 7. Running, Testing & Building the Frontend

> **Windows PowerShell note:** Use `npm.cmd` instead of `npm` if `.ps1` script execution is restricted.

```powershell
cd "d:\clearence ManagementSystem\react-app"

# 1. Install dependencies
npm.cmd install

# 2. Run Vite dev server (local demo mode on http://localhost:5173)
npm.cmd run dev

# 3. Run Vite dev server connected to live Spring Boot backend (:8080)
$env:VITE_USE_LOCAL_DEMO_DATA="false"
npm.cmd run dev

# 4. Run code-quality lint check (ESLint)
npm.cmd run lint

# 5. Run unit & component tests (Vitest + React Testing Library)
npm.cmd test

# 6. Build production bundle (outputs to react-app/dist/)
npm.cmd run build
```

---

## 8. Backend, Database & Deployment Quick Reference

- **Single-Container Build (`Dockerfile`):**
  1. `node:22-alpine` builds `react-app/` with `VITE_API_BASE_URL=/api/v1` and `VITE_USE_LOCAL_DEMO_DATA=false`.
  2. `maven:3.9-eclipse-temurin-21-alpine` copies `dist/` into `backend/src/main/resources/static/` and packages `app.jar`.
  3. `eclipse-temurin:21-jre-alpine` runs `java -jar app.jar` on `${PORT:8080}`; `SpaWebConfig.java` forwards non-API React Router routes to `/static/index.html`.
- **Database (`backend/src/main/resources/schema.sql`):**
  - 12 tables in Supabase PostgreSQL (`colleges`, `academic_departments`, `user_accounts`, `departments`, `students`, `department_officers`, `clearance_requests`, `department_reviews`, `lent_materials`, `notifications`, `activity_logs`, `clearance_settings`).
  - `DataSeeder.java` seeds initial colleges, departments, units, officers, students, sample requests, and BCrypt user accounts on first boot.
- **CI/CD (`.github/workflows/ci-cd.yml`):**
  - Runs `backend` (`mvn -B test` + JAR), `frontend` (`eslint`, `vitest`, `vite build`), `docker-verify` (`Dockerfile` build check), and `deploy` (Render Deploy Hook on `main`).
