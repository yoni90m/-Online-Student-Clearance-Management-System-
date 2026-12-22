package edu.dbu.clearance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(
    name = "academic_departments",
    uniqueConstraints = @UniqueConstraint(columnNames = {"college_id", "department_name"})
)
public class AcademicDepartment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "department_id")
    private Long id;

    @Column(name = "department_name", nullable = false, length = 180)
    private String name;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "college_id", nullable = false)
    @JsonIgnore
    private College college;

    @Transient
    public Long getCollegeId() {
        return college != null ? college.getId() : null;
    }

    @Transient
    public String getCollegeName() {
        return college != null ? college.getName() : null;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public College getCollege() { return college; }
    public void setCollege(College college) { this.college = college; }
}
