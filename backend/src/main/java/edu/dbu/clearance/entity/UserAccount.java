package edu.dbu.clearance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "user_accounts")
public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String identifier;

    @Column(unique = true, length = 80)
    private String username;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @JsonIgnore
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false, length = 40)
    private String role; // STUDENT, DEPARTMENT_OFFICER, ADMIN

    @Column(name = "college_id")
    private Long collegeId;

    @Column(name = "college_name", length = 150)
    private String collegeName;

    @Column(name = "academic_department_id")
    private Long academicDepartmentId;

    @Column(name = "academic_department_name", length = 150)
    private String academicDepartmentName;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "department_name", length = 150)
    private String departmentName;

    @Column(nullable = false, length = 30)
    private String status = "Active";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public Long getCollegeId() { return collegeId; }
    public void setCollegeId(Long collegeId) { this.collegeId = collegeId; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public Long getAcademicDepartmentId() { return academicDepartmentId; }
    public void setAcademicDepartmentId(Long academicDepartmentId) { this.academicDepartmentId = academicDepartmentId; }
    public String getAcademicDepartmentName() { return academicDepartmentName; }
    public void setAcademicDepartmentName(String academicDepartmentName) { this.academicDepartmentName = academicDepartmentName; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
