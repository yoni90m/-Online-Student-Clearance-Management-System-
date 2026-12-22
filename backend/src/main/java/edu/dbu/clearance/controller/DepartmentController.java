package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.Department;
import edu.dbu.clearance.repository.DepartmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/departments")
public class DepartmentController {

    private final DepartmentRepository deptRepo;

    public DepartmentController(DepartmentRepository deptRepo) {
        this.deptRepo = deptRepo;
    }

    @GetMapping
    public List<Department> getAll() {
        return deptRepo.findAll();
    }

    @PostMapping
    public Department create(@RequestBody Department dept) {
        return deptRepo.save(dept);
    }

    @PutMapping("/{id}")
    public Department update(@PathVariable Long id, @RequestBody Department updates) {
        Department existing = deptRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        existing.setCode(updates.getCode());
        existing.setName(updates.getName());
        existing.setHeadName(updates.getHeadName());
        existing.setEmail(updates.getEmail());
        existing.setLocation(updates.getLocation());
        existing.setDescription(updates.getDescription());
        existing.setActive(updates.isActive());
        existing.setRequired(updates.isRequired());
        return deptRepo.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        deptRepo.deleteById(id);
    }
}
