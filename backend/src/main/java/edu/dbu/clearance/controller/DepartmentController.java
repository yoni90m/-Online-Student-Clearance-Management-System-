package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.Department;
import edu.dbu.clearance.repository.DepartmentRepository;
import edu.dbu.clearance.service.ValidationHelper;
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
        validateDepartment(dept, null);
        return deptRepo.save(dept);
    }

    @PutMapping("/{id}")
    public Department update(@PathVariable Long id, @RequestBody Department updates) {
        Department existing = deptRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        validateDepartment(updates, id);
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

    private void validateDepartment(Department dept, Long excludeId) {
        String code = ValidationHelper.validateCode(dept.getCode(), "Unit Code", 16);
        boolean duplicateCode = deptRepo.findAll().stream()
                .anyMatch(d -> !d.getId().equals(excludeId) && code.equalsIgnoreCase(d.getCode()));
        if (duplicateCode) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Clearance Unit Code " + code + " already exists.");
        }
        dept.setCode(code);
        dept.setName(ValidationHelper.validateLettersOnlyText(dept.getName(), "Unit Name", 2, 150));
        dept.setHeadName(ValidationHelper.validatePersonName(dept.getHeadName(), "Department Lead Name", true));
        dept.setEmail(ValidationHelper.validateEmail(dept.getEmail()));
        dept.setLocation(ValidationHelper.validateTextName(dept.getLocation(), "Location", 2, 200));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        if (!deptRepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found");
        }
        deptRepo.deleteById(id);
    }
}
