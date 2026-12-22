package edu.dbu.clearance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(
    name = "department_reviews",
    uniqueConstraints = @UniqueConstraint(columnNames = {"clearance_request_id", "department_id"})
)
public class DepartmentReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "clearance_request_id", nullable = false)
    private ClearanceRequest clearanceRequest;

    @Column(name = "department_id", nullable = false)
    private Long departmentId;

    @Column(name = "department_name", nullable = false, length = 150)
    private String departmentName;

    @Column(nullable = false, length = 30)
    private String status = "Pending";

    @Column(name = "officer_name", length = 150)
    private String officerName;

    @Column(name = "reviewed_at", length = 40)
    private String reviewedAt;

    @Column(length = 1000)
    private String comment;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ClearanceRequest getClearanceRequest() { return clearanceRequest; }
    public void setClearanceRequest(ClearanceRequest clearanceRequest) { this.clearanceRequest = clearanceRequest; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getOfficerName() { return officerName; }
    public void setOfficerName(String officerName) { this.officerName = officerName; }
    public String getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(String reviewedAt) { this.reviewedAt = reviewedAt; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
}
