# Debre Berhan University — College of Computing
## Software Engineering Department | Software Engineering Tools and Practices
### Group Mini-Project Assessment Guide & Evidence Checklist

---

## 1. Project Title & Problem Statement

- **Project Title:** **Debre Berhan University Online Student Clearance Management System (`DBU Clear`)**
- **Problem Addressed:** Traditional paper-based student clearance at Debre Berhan University requires students to walk across multiple campus offices (Library, Book Store, Dormitory, Cafeteria, Finance, ICT, and Registrar), causing long queues, lost paper forms, delayed verification of borrowed materials, and manual record archiving.
- **Intended Users (Actors):**
  1. **Students:** Register, submit clearance requests, track departmental approvals/comments, resubmit rejected items, and print/save their Final Clearance Certificate.
  2. **Department Officers & Unit Staff (Librarian, Book Store, Cafeteria, Dormitory, Finance, ICT):** Record/update/delete lent materials, upload records to the central database, generate reports, and approve/reject clearance requests.
  3. **Administrator / Registrar:** Manage students, departments, and officer accounts; inspect all clearance requests; archive cleared forms; and export analytics reports.

---

## 2. Jira Project Planning & Task Division (Scrum / Kanban)

Create a **Jira Software** project (`DBU-CLR`) with columns: **To Do → In Progress → Code Review (PR) → Testing → Done**.

| Member | Branch Name | Jira Key | Assigned Feature / Deliverable |
| :--- | :--- | :--- | :--- |
| **Member 1** | `feature/auth-security` | `DBU-101` | Login, Student Registration, Recover/Change Password, JWT & `SecurityConfig` |
| **Member 2** | `feature/student-portal` | `DBU-102` | Student Dashboard, Submit Clearance, Track Status, Certificate Print/Save, Notifications |
| **Member 3** | `feature/department-materials` | `DBU-103` | Officer Desk, Approve/Reject, Lent Materials CRUD, CSV Import, Central DB Upload & Report |
| **Member 4** | `feature/admin-reports` | `DBU-104` | Admin Dashboard, Manage Students/Departments/Officers, SVG Chart & CSV Reports |
| **Member 5** | `feature/devops-ci-docker` | `DBU-105` | Home Page Carousel, Dockerfiles, `docker-compose.yml`, GitHub Actions CI/CD, JUnit Tests |

> **Evidence for Assessment:** Export/screenshot your Jira Board, Sprint Burndown/Kanban progress, and individual Jira activity logs linked to each member's commits (`DBU-101: ...`).

---

## 3. Git & GitHub Collaboration Workflow

1. **Initialize & Push Shared Repository (Team Lead):**
   ```bash
   git init
   git add .
   git commit -m "chore: initial DBU Student Clearance Management System"
   git branch -M main
   git remote add origin https://github.com/<your-org>/dbu-student-clearance.git
   git push -u origin main
   ```
2. **Each Member Works on Their Own Feature Branch:**
   ```bash
   git checkout -b feature/student-portal
   # Make incremental commits referencing Jira task IDs:
   git add .
   git commit -m "DBU-102: implement student clearance status and certificate print"
   git push -u origin feature/student-portal
   ```
3. **Pull Requests, Code Review & Merge Conflict Resolution:**
   - Open a **Pull Request (PR)** on GitHub from `feature/<name>` into `main`.
   - Have at least one teammate review and approve the PR.
   - If a merge conflict occurs:
     ```bash
     git fetch origin
     git merge origin/main
     # Resolve conflict markers in editor, then:
     git add .
     git commit -m "chore: resolve merge conflict with main"
     git push
     ```
   - Merge the PR into `main` so GitHub shows full contributor graphs, PR history, and incremental commits.

---

## 4. Testing Process & CI/CD Pipeline

- **Automated Backend Unit Tests (JUnit 5 + Mockito):**
  Located at `backend/src/test/java/edu/dbu/clearance/ClearanceServiceTest.java`:
  1. `jwtTokenShouldGenerateAndParseClaims()` — Verifies JWT generation & claim parsing.
  2. `passwordEncoderShouldHashAndMatch()` — Verifies BCrypt password hashing.
  3. `approveShouldFailWhenStudentHasUnreturnedMaterial()` — Verifies `HTTP 409 Conflict` when a student holds unreturned property.
  4. `approveAllDepartmentsShouldMarkFullyClearedAndArchive()` — Verifies automatic `Fully Cleared` status, certificate generation, and Registrar archiving.
  Run locally: `cd backend && mvn test`
- **Frontend Production Build Verification:**
  Run locally: `cd react-app && npm run build`
- **GitHub Actions CI/CD Workflow (`.github/workflows/ci-cd.yml`):**
  Automatically runs on every `push` and `pull_request` to `main`/`develop`:
  1. **Backend Job:** Sets up JDK 21, runs `mvn test`, packages the Spring Boot JAR, and uploads it as an artifact.
  2. **Frontend Job:** Sets up Node 22, runs `npm ci && npm run build`, and uploads `react-app/dist`.
  3. **Docker Verify Job:** Runs `docker compose build` on pushes to `main`.

---

## 5. Deployment & Submission Links Checklist

Before your demonstration, fill in your live URLs below:
- **GitHub Repository URL:** `https://github.com/<your-username>/dbu-student-clearance`
- **Jira Project Board URL:** `https://<your-team>.atlassian.net/jira/software/projects/DBU/boards/1`
- **GitHub Actions CI/CD Runs:** `https://github.com/<your-username>/dbu-student-clearance/actions`
- **Deployed Frontend (Vercel / Netlify):** `https://<your-app>.vercel.app`
- **Deployed Backend API (Render / Koyeb):** `https://<your-api>.onrender.com/api/v1`
