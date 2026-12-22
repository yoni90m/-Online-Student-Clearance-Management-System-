# Debre Berhan University — Student Clearance Management System (DBU Clear Portal)

A modern, responsive **Debre Berhan University (DBU)** Student Clearance Management System frontend built with **HTML5**, **CSS3**, **Bootstrap 5**, **Font Awesome 6**, and **Vanilla JavaScript (ES6+)**, architected for seamless integration with a **Java (Spring Boot / Jakarta EE) REST API** and **MySQL** database.

---

## Design Highlights

- **Color Palette:** Navy Blue (`#0F2942`), White (`#FFFFFF`), and Light Blue (`#38BDF8` / `#2B8CEE`)
- **Responsive Shell:** Collapsible left sidebar navigation, sticky top bar with global search, notification badge, user profile dropdown, statistics cards, and print-ready views.
- **Clearance Status Indicators:**
  - `Pending` — Amber badge (Waiting for department review)
  - `Approved` — Green badge (Department has approved)
  - `Rejected` — Red badge (Department has rejected with reason)
  - `Fully Cleared` — Navy badge (All required departments approved; unlocks printable certificate)

---

## Folder Structure

```text
Student-Clearance-System/
├── index.html
├── README.md
├── assets/
│   ├── images/
│   │   ├── logo.png
│   │   ├── university.jpg
│   │   └── profile.png
│   └── icons/
│       ├── clearance-shield.svg
│       └── status-cleared.svg
├── css/
│   ├── style.css
│   ├── login.css
│   ├── register.css
│   ├── dashboard.css
│   ├── admin.css
│   ├── student.css
│   └── department.css
├── js/
│   ├── main.js
│   ├── login.js
│   ├── register.js
│   ├── auth.js
│   ├── api.js
│   ├── admin/
│   │   ├── dashboard.js
│   │   ├── students.js
│   │   ├── departments.js
│   │   └── reports.js
│   ├── student/
│   │   ├── dashboard.js
│   │   ├── profile.js
│   │   ├── clearance.js
│   │   └── status.js
│   └── department/
│       ├── dashboard.js
│       ├── requests.js
│       └── approvals.js
├── pages/
│   ├── auth/
│   │   ├── login.html
│   │   └── register.html
│   ├── admin/
│   │   ├── dashboard.html
│   │   ├── manage-students.html
│   │   ├── manage-departments.html
│   │   ├── manage-officers.html
│   │   ├── clearance-requests.html
│   │   └── reports.html
│   ├── student/
│   │   ├── dashboard.html
│   │   ├── profile.html
│   │   ├── clearance-request.html
│   │   ├── clearance-status.html
│   │   └── notifications.html
│   └── department/
│       ├── dashboard.html
│       ├── student-requests.html
│       ├── approve-clearance.html
│       └── history.html
└── components/
    ├── sidebar.html
    ├── navbar.html
    ├── footer.html
    └── cards.html
```

---

## How to Run Locally

Because `js/main.js` loads reusable templates from `components/` (with a built-in fallback for `file://`), you can run the frontend in any of the following ways:

### Option 1: VS Code Live Server (Recommended)
1. Open the project folder in VS Code.
2. Right-click `index.html` and choose **Open with Live Server**.

### Option 2: Python HTTP Server
```bash
python -m http.server 5500
```
Then open `http://localhost:5500/` in your browser.

### Option 3: Node.js Static Server
```bash
npx serve .
```

---

## React + React-Bootstrap Version (`react-app/`)

A full **React 18 + React-Bootstrap 2 + Bootstrap 5 + React Router** Single Page Application is also included under `react-app/`:

```bash
cd react-app
npm.cmd install
npm.cmd run dev
```

Then open `http://localhost:5173/`. To build for production, run `npm.cmd run build`.

---

## Running Full Stack with Docker (`docker-compose.yml`)

Run **MySQL 8**, **Spring Boot (`:8080`)**, and **React + Nginx (`:3000`)** together:

```bash
docker compose up --build -d
```

- **Frontend (React + Nginx):** `http://localhost:3000` (proxies `/api/*` to the Spring Boot backend)
- **Backend REST API:** `http://localhost:8080/api/v1`
- **MySQL 8:** `localhost:3307` (`dbu_clearance_db`, mapped from container `3306` to avoid conflict with local MySQL on `3306`)

To stop all containers:
```bash
docker compose down
```

---

## Demo Accounts (Frontend Demonstration Mode)

On `pages/auth/login.html`, click any of the **Quick Autofill** buttons or use:
- **Student:** `selamawit.tadesse@student.dbu.edu.et` / `Student@2026`
- **Department Officer:** `officer.dormitory@dbu.edu.et` / `Officer@2026`
- **Administrator:** `admin@dbu.edu.et` / `Admin@2026`

> Note: Frontend demonstration data is stored locally in `localStorage` (`dbu_clear_demo_db_v2`) via `DemoStore` in `js/api.js`. There is no fake backend server; clearing browser storage resets the sample dataset.

---

## Connecting to a Java Backend & MySQL Database

1. Open `js/api.js` and update `API_CONFIG`:
   ```js
   const API_CONFIG = {
     BASE_URL: 'http://localhost:8080/api/v1',
     USE_LOCAL_DEMO_DATA: false,
     ...
   };
   ```
2. Implement the following REST endpoints in your Java (Spring Boot / Jakarta EE) backend:
   - `POST /api/v1/auth/login` — Authenticate user & return `{ token, user }`
   - `POST /api/v1/auth/register` — Register new student account
   - `GET/POST/PUT/DELETE /api/v1/students` — Student CRUD
   - `GET/POST/PUT/DELETE /api/v1/departments` — Department CRUD
   - `GET/POST/PUT /api/v1/officers` — Department officer management
   - `GET/POST /api/v1/clearances` — All clearance requests & new submission
   - `GET /api/v1/clearances/student/{studentId}` — Student clearance tracker
   - `PATCH /api/v1/clearances/{id}/review` — Officer approve/reject with comment
   - `PATCH /api/v1/clearances/{id}/resubmit` — Student resubmission after rejection
   - `GET/PATCH /api/v1/notifications` — Student notifications
   - `GET /api/v1/reports/activities` — Audit & activity log
3. Ensure CORS is enabled on your Java backend for your frontend origin (e.g., `http://localhost:5500`).
4. Suggested MySQL tables: `users`, `students`, `departments`, `department_officers`, `clearance_requests`, `clearance_department_reviews`, `notifications`, and `activity_logs`.
