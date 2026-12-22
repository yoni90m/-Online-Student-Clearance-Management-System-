# DBU Student Clearance Management System — Java Spring Boot & MySQL Backend

This folder contains the complete **Spring Boot 3 + Spring Data JPA + Spring Security (JWT) + MySQL 8** REST API for Debre Berhan University (`edu.dbu:clearance-backend`).

## Prerequisites
- **Java JDK 21+** (verified with `jdk-25.0.5` targeting Java 21)
- **Apache Maven 3.9+** (`apache-maven-3.10.0`)
- **MySQL Server 8.0** running on `localhost:3306`

## Quick Start

1. **Configure MySQL Credentials:**
   Edit `src/main/resources/application.properties` (or set `MYSQL_PASSWORD` environment variable):
   ```properties
   spring.datasource.username=root
   spring.datasource.password=your_mysql_password
   ```
   Hibernate automatically creates `dbu_clearance_db` (via `createDatabaseIfNotExist=true`), builds all tables, and `DataSeeder` populates initial DBU departments, officers, students, clearance requests, lent materials, and BCrypt user accounts on first boot.
   *(An explicit DDL script is also included in `src/main/resources/schema.sql`.)*

2. **Run the Spring Boot API:**
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
   The REST API starts on `http://localhost:8080/api/v1`.

3. **Connect the React / Static Frontend:**
   - In `react-app/src/services/api.js` (and `js/api.js` for the static version), set:
     ```js
     USE_LOCAL_DEMO_DATA: false
     ```
   - Start React (`cd react-app && npm.cmd run dev`) on `http://localhost:5173/`.

## Seeded Demo Login Passwords (BCrypt Hashed)
- **Admin:** `admin@dbu.edu.et` / `Admin@2026`
- **Student:** `selamawit.tadesse@student.dbu.edu.et` / `Student@2026`
- **Officers (Dormitory / Library / Cafeteria / Book Store):** `officer.dormitory@dbu.edu.et`, `officer.library@dbu.edu.et`, `officer.cafeteria@dbu.edu.et`, `officer.bookstore@dbu.edu.et` / `Officer@2026`

## Key Implemented CRC Rules
- **Table 15 (Manage Property Post-Condition):** `ClearanceService.reviewDepartment()` blocks approving a student's clearance in a department (`HTTP 409 Conflict`) if `lent_materials` contains any `Unreturned` or `Fine Due` item for that student in that unit.
- **Table 14 (Registrar Archive):** Automatically archives cleared forms (`registrarArchived = true`) and issues `DBU-CERT-2026-...` once all required departments approve.
