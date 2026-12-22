# DBU Student Clearance Management System — Java Spring Boot & Supabase PostgreSQL Backend

This folder contains the complete **Spring Boot 3 + Spring Data JPA + Spring Security (JWT) + Supabase PostgreSQL** REST API for Debre Berhan University (`edu.dbu:clearance-backend`).

## Prerequisites
- **Java JDK 21+**
- **Apache Maven 3.9+**
- A **Supabase** project (or local PostgreSQL 16+)

## Quick Start

1. **Configure Supabase PostgreSQL Credentials:**
   Copy `.env.example` in the repository root to `.env` (or export environment variables):
   ```env
   SPRING_DATASOURCE_URL=jdbc:postgresql://aws-0-<region>.pooler.supabase.com:6543/postgres?sslmode=require&prepareThreshold=0
   SPRING_DATASOURCE_USERNAME=postgres.<your-project-ref>
   SPRING_DATASOURCE_PASSWORD=<your-supabase-db-password>
   ```
   Hibernate (`ddl-auto=update`) builds all tables automatically, and `DataSeeder` populates initial DBU colleges, academic departments, clearance units, officers, students, clearance requests, lent materials, and BCrypt user accounts on first boot.
   *(An explicit DDL script with recommended indexes and Supabase Row-Level Security hardening is included in `src/main/resources/schema.sql`.)*

2. **Run the Spring Boot API:**
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
   The REST API starts on `http://localhost:8080/api/v1`.

3. **Run Both Frontend & Backend in One Container:**
   From the repository root:
   ```powershell
   docker compose up --build -d
   ```

## Seeded Demo Login Passwords (BCrypt Hashed)
- **Admin:** `admin@dbu.edu.et` / `Admin@2026`
- **Student:** `selamawit.tadesse@student.dbu.edu.et` / `Student@2026`
- **Officers (Dormitory / Library / Cafeteria / Book Store):** `officer.dormitory@dbu.edu.et`, `officer.library@dbu.edu.et`, `officer.cafeteria@dbu.edu.et`, `officer.bookstore@dbu.edu.et` / `Officer@2026`

## Key Implemented CRC Rules
- **Table 15 (Manage Property Post-Condition):** `ClearanceService.reviewDepartment()` blocks approving a student's clearance in a department (`HTTP 409 Conflict`) if `lent_materials` contains any `Unreturned` or `Fine Due` item for that student in that unit.
- **Table 14 (Registrar Archive):** Automatically archives cleared forms (`registrarArchived = true`) and issues `DBU-CERT-2026-...` once all required departments approve.
