package edu.dbu.clearance.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "clearance_requests")
public class ClearanceRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_no", nullable = false, unique = true, length = 60)
    private String referenceNo;

    @Column(name = "student_id", nullable = false, length = 50)
    private String studentId;

    @Column(name = "student_name", nullable = false, length = 160)
    private String studentName;

    @Column(name = "college_id")
    private Long collegeId;

    @Column(name = "department_id")
    private Long departmentId;

    @Column(name = "department_name", length = 150)
    private String departmentName;

    @Column(name = "assigned_officer_id")
    private Long assignedOfficerId;

    @Column(name = "assigned_officer_name", length = 150)
    private String assignedOfficerName;

    @Column(length = 150)
    private String program;

    @Column(length = 150)
    private String faculty;

    @Column(nullable = false, length = 120)
    private String reason;

    @Column(name = "academic_session", length = 40)
    private String academicSession;

    @Column(name = "submitted_at", length = 40)
    private String submittedAt;

    @Column(name = "completed_at", length = 40)
    private String completedAt;

    @Column(length = 1000)
    private String notes;

    @Column(name = "overall_status", nullable = false, length = 40)
    private String overallStatus = "Pending";

    @Column(name = "certificate_no", length = 80)
    private String certificateNo;

    @Column(name = "registrar_archived", nullable = false)
    private boolean registrarArchived = false;

    @OneToMany(mappedBy = "clearanceRequest", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<DepartmentReview> departmentReviews = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getReferenceNo() { return referenceNo; }
    public void setReferenceNo(String referenceNo) { this.referenceNo = referenceNo; }
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public Long getCollegeId() { return collegeId; }
    public void setCollegeId(Long collegeId) { this.collegeId = collegeId; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public Long getAssignedOfficerId() { return assignedOfficerId; }
    public void setAssignedOfficerId(Long assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; }
    public String getAssignedOfficerName() { return assignedOfficerName; }
    public void setAssignedOfficerName(String assignedOfficerName) { this.assignedOfficerName = assignedOfficerName; }
    public String getProgram() { return program; }
    public void setProgram(String program) { this.program = program; }
    public String getFaculty() { return faculty; }
    public void setFaculty(String faculty) { this.faculty = faculty; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getAcademicSession() { return academicSession; }
    public void setAcademicSession(String academicSession) { this.academicSession = academicSession; }
    public String getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(String submittedAt) { this.submittedAt = submittedAt; }
    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getOverallStatus() { return overallStatus; }
    public void setOverallStatus(String overallStatus) { this.overallStatus = overallStatus; }
    public String getCertificateNo() { return certificateNo; }
    public void setCertificateNo(String certificateNo) { this.certificateNo = certificateNo; }
    public boolean isRegistrarArchived() { return registrarArchived; }
    public void setRegistrarArchived(boolean registrarArchived) { this.registrarArchived = registrarArchived; }
    public List<DepartmentReview> getDepartmentReviews() { return departmentReviews; }
    public void setDepartmentReviews(List<DepartmentReview> departmentReviews) {
        this.departmentReviews = departmentReviews;
        if (departmentReviews != null) {
            departmentReviews.forEach(r -> r.setClearanceRequest(this));
        }
    }
}
