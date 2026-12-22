package edu.dbu.clearance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "colleges")
public class College {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "college_id")
    private Long id;

    @Column(name = "college_name", nullable = false, unique = true, length = 180)
    private String name;

    @Column(length = 500)
    private String description;

    @JsonIgnore
    @OneToMany(mappedBy = "college", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AcademicDepartment> departments = new ArrayList<>();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<AcademicDepartment> getDepartments() { return departments; }
    public void setDepartments(List<AcademicDepartment> departments) { this.departments = departments; }
}
