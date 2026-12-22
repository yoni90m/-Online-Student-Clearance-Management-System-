package edu.dbu.clearance.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "lent_materials")
public class LentMaterial {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "department_id", nullable = false)
    private Long departmentId;

    @Column(name = "department_name", nullable = false, length = 150)
    private String departmentName;

    @Column(name = "student_id", nullable = false, length = 50)
    private String studentId;

    @Column(name = "student_name", nullable = false, length = 160)
    private String studentName;

    @Column(name = "item_code", nullable = false, length = 60)
    private String itemCode;

    @Column(name = "item_name", nullable = false, length = 200)
    private String itemName;

    @Column(nullable = false)
    private int quantity = 1;

    @Column(name = "lent_date", length = 30)
    private String lentDate;

    @Column(nullable = false, length = 30)
    private String status = "Unreturned";

    @Column(name = "synced_to_central", nullable = false)
    private boolean syncedToCentral = false;

    @Column(length = 500)
    private String notes;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getItemCode() { return itemCode; }
    public void setItemCode(String itemCode) { this.itemCode = itemCode; }
    public String getItemName() { return itemName; }
    public void setItemName(String itemName) { this.itemName = itemName; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public String getLentDate() { return lentDate; }
    public void setLentDate(String lentDate) { this.lentDate = lentDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isSyncedToCentral() { return syncedToCentral; }
    public void setSyncedToCentral(boolean syncedToCentral) { this.syncedToCentral = syncedToCentral; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
