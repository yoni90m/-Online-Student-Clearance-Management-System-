package edu.dbu.clearance.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "department_officers")
public class DepartmentOfficer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "staff_id", nullable = false, unique = true, length = 50)
    private String staffId;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "college_id")
    private Long collegeId;

    @Column(name = "college_name", length = 150)
    private String collegeName;

    @Column(name = "academic_department_id")
    private Long academicDepartmentId;

    @Column(name = "academic_department_name", length = 150)
    private String academicDepartmentName;

    @Column(name = "department_id", nullable = false)
    private Long departmentId;

    @Column(name = "department_name", nullable = false, length = 150)
    private String departmentName;

    @Column(nullable = false, length = 40)
    private String role = "DEPARTMENT_OFFICER";

    @Column(nullable = false, length = 30)
    private String status = "Active";

    @Column(length = 50)
    private String phone;

    @Column(name = "created_at", length = 30)
    private String createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getStaffId() { return staffId; }
    public void setStaffId(String staffId) { this.staffId = staffId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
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
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
