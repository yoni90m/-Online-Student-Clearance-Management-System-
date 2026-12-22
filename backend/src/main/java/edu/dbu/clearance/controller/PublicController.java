package edu.dbu.clearance.controller;

import edu.dbu.clearance.repository.ClearanceRequestRepository;
import edu.dbu.clearance.repository.DepartmentRepository;
import edu.dbu.clearance.repository.StudentRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Public aggregate statistics only (exposes zero student PII).
 */
@RestController
@RequestMapping("/api/v1/public")
public class PublicController {

    private final StudentRepository studentRepo;
    private final DepartmentRepository deptRepo;
    private final ClearanceRequestRepository clearanceRepo;

    public PublicController(StudentRepository studentRepo, DepartmentRepository deptRepo, ClearanceRequestRepository clearanceRepo) {
        this.studentRepo = studentRepo;
        this.deptRepo = deptRepo;
        this.clearanceRepo = clearanceRepo;
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        long students = studentRepo.count();
        long depts = deptRepo.findByActiveTrueAndRequiredTrue().size();
        var allReqs = clearanceRepo.findAll();
        long cleared = allReqs.stream().filter(r -> "Fully Cleared".equalsIgnoreCase(r.getOverallStatus())).count();
        return Map.of(
                "students", students,
                "departments", depts,
                "requests", allReqs.size(),
                "cleared", cleared
        );
    }
}
