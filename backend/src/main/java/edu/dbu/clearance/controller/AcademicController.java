package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.AcademicDepartment;
import edu.dbu.clearance.entity.College;
import edu.dbu.clearance.repository.AcademicDepartmentRepository;
import edu.dbu.clearance.repository.CollegeRepository;
import edu.dbu.clearance.service.ValidationHelper;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/academics")
public class AcademicController {

    private final CollegeRepository collegeRepo;
    private final AcademicDepartmentRepository deptRepo;

    public AcademicController(CollegeRepository collegeRepo, AcademicDepartmentRepository deptRepo) {
        this.collegeRepo = collegeRepo;
        this.deptRepo = deptRepo;
    }

    @GetMapping("/colleges")
    public List<College> getColleges() {
        return collegeRepo.findAll();
    }

    @GetMapping("/colleges/{collegeId}/departments")
    public List<AcademicDepartment> getDepartmentsByCollege(@PathVariable Long collegeId) {
        return deptRepo.findByCollegeIdOrderByNameAsc(collegeId);
    }

    @GetMapping("/departments")
    public List<AcademicDepartment> getAllDepartments() {
        return deptRepo.findAll();
    }

    @PostMapping("/colleges")
    @PreAuthorize("hasRole('ADMIN')")
    public College createCollege(@RequestBody Map<String, String> body) {
        String name = ValidationHelper.validateLettersOnlyText(body.get("name"), "College name", 2, 180);
        if (collegeRepo.findByNameIgnoreCase(name).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "College already exists");
        }
        College c = new College();
        c.setName(name);
        c.setDescription(body.getOrDefault("description", "").trim());
        return collegeRepo.save(c);
    }

    @PutMapping("/colleges/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public College updateCollege(@PathVariable Long id, @RequestBody Map<String, String> body) {
        College c = collegeRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found"));
        String rawName = body.getOrDefault("name", "").trim();
        if (!rawName.isEmpty()) {
            String name = ValidationHelper.validateLettersOnlyText(rawName, "College name", 2, 180);
            collegeRepo.findByNameIgnoreCase(name).ifPresent(other -> {
                if (!other.getId().equals(c.getId())) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "College already exists");
                }
            });
            c.setName(name);
        }
        if (body.containsKey("description")) c.setDescription(body.getOrDefault("description", "").trim());
        return collegeRepo.save(c);
    }

    @PostMapping("/colleges/{collegeId}/departments")
    @PreAuthorize("hasRole('ADMIN')")
    public AcademicDepartment createDepartment(@PathVariable Long collegeId, @RequestBody Map<String, String> body) {
        College college = collegeRepo.findById(collegeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found"));
        String name = ValidationHelper.validateLettersOnlyText(body.get("name"), "Department name", 2, 180);
        if (deptRepo.findByCollegeIdAndNameIgnoreCase(collegeId, name).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Department already exists in this college");
        }
        AcademicDepartment d = new AcademicDepartment();
        d.setName(name);
        d.setCollege(college);
        return deptRepo.save(d);
    }

    @PutMapping("/departments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public AcademicDepartment updateDepartment(@PathVariable Long id, @RequestBody Map<String, String> body) {
        AcademicDepartment d = deptRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        String name = ValidationHelper.validateLettersOnlyText(body.get("name"), "Department name", 2, 180);
        deptRepo.findByCollegeIdAndNameIgnoreCase(d.getCollege().getId(), name).ifPresent(other -> {
            if (!other.getId().equals(d.getId())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Department already exists in this college");
            }
        });
        d.setName(name);
        return deptRepo.save(d);
    }

    @DeleteMapping("/departments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDepartment(@PathVariable Long id) {
        deptRepo.deleteById(id);
    }
}
