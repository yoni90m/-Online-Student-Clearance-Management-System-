package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.AcademicDepartment;
import edu.dbu.clearance.entity.College;
import edu.dbu.clearance.repository.AcademicDepartmentRepository;
import edu.dbu.clearance.repository.CollegeRepository;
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
        String name = body.getOrDefault("name", "").trim();
        if (name.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "College name is required");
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
        String name = body.getOrDefault("name", "").trim();
        if (!name.isEmpty()) c.setName(name);
        if (body.containsKey("description")) c.setDescription(body.getOrDefault("description", "").trim());
        return collegeRepo.save(c);
    }

    @PostMapping("/colleges/{collegeId}/departments")
    @PreAuthorize("hasRole('ADMIN')")
    public AcademicDepartment createDepartment(@PathVariable Long collegeId, @RequestBody Map<String, String> body) {
        College college = collegeRepo.findById(collegeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "College not found"));
        String name = body.getOrDefault("name", "").trim();
        if (name.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Department name is required");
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
        String name = body.getOrDefault("name", "").trim();
        if (name.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Department name is required");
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
