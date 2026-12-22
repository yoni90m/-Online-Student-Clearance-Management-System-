package edu.dbu.clearance.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "clearance_settings")
public class ClearanceSettings {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "is_open", nullable = false)
    private boolean open = true;

    @Column(name = "open_at", length = 40)
    private String openAt;

    @Column(name = "close_at", length = 40)
    private String closeAt;

    @Column(name = "academic_session", length = 40)
    private String academicSession = "2025/2026";

    @Column(length = 500)
    private String notice;

    @Column(name = "updated_at", length = 40)
    private String updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public boolean isOpen() { return open; }
    public void setOpen(boolean open) { this.open = open; }
    public String getOpenAt() { return openAt; }
    public void setOpenAt(String openAt) { this.openAt = openAt; }
    public String getCloseAt() { return closeAt; }
    public void setCloseAt(String closeAt) { this.closeAt = closeAt; }
    public String getAcademicSession() { return academicSession; }
    public void setAcademicSession(String academicSession) { this.academicSession = academicSession; }
    public String getNotice() { return notice; }
    public void setNotice(String notice) { this.notice = notice; }
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
