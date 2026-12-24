package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.AcademicDepartment;
import edu.dbu.clearance.entity.College;
import edu.dbu.clearance.entity.DepartmentOfficer;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.AcademicDepartmentRepository;
import edu.dbu.clearance.repository.CollegeRepository;
import edu.dbu.clearance.repository.DepartmentOfficerRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.ValidationHelper;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/officers")
public class OfficerController {

    private final DepartmentOfficerRepository officerRepo;
    private final UserAccountRepository userRepo;
    private final CollegeRepository collegeRepo;
    private final AcademicDepartmentRepository academicDeptRepo;
    private final PasswordEncoder passwordEncoder;

    public OfficerController(
            DepartmentOfficerRepository officerRepo,
            UserAccountRepository userRepo,
            CollegeRepository collegeRepo,
            AcademicDepartmentRepository academicDeptRepo,
            PasswordEncoder passwordEncoder) {
        this.officerRepo = officerRepo;
        this.userRepo = userRepo;
        this.collegeRepo = collegeRepo;
        this.academicDeptRepo = academicDeptRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<DepartmentOfficer> getAll() {
        return officerRepo.findAll();
    }

    @GetMapping("/me")
    public DepartmentOfficer getMyProfile(org.springframework.security.core.Authentication auth) {
        String key = auth.getName();
        return officerRepo.findByEmailIgnoreCaseOrStaffIdIgnoreCase(key, key)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officer profile not found"));
    }

    @PostMapping
    public DepartmentOfficer create(@RequestBody DepartmentOfficer officer) {
        officer.setStaffId(ValidationHelper.normalizeAndValidateDbuId(officer.getStaffId(), "Staff ID"));
        officer.setFullName(ValidationHelper.validatePersonName(officer.getFullName(), "Full Name", true));
        officer.setEmail(ValidationHelper.validateEmail(officer.getEmail()));
        officer.setPhone(ValidationHelper.validatePhone(officer.getPhone()));

        if (officerRepo.findByEmailIgnoreCaseOrStaffIdIgnoreCase(officer.getEmail(), officer.getStaffId()).isPresent()
                || userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(officer.getEmail(), officer.getStaffId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Officer Staff ID or Email is already registered.");
        }

        resolveAcademicAssignment(officer);
        if (officer.getDepartmentId() == null) officer.setDepartmentId(0L);
        if (officer.getDepartmentName() == null || officer.getDepartmentName().isBlank()) {
            officer.setDepartmentName(officer.getAcademicDepartmentName() != null ? officer.getAcademicDepartmentName() : "Department");
        }
        if (officer.getCreatedAt() == null || officer.getCreatedAt().isBlank()) {
            officer.setCreatedAt(java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        }
        DepartmentOfficer saved = officerRepo.save(officer);
        if (userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(saved.getEmail(), saved.getStaffId()).isEmpty()) {
            UserAccount acc = new UserAccount();
            acc.setIdentifier(saved.getStaffId());
            acc.setUsername(saved.getStaffId().toLowerCase());
            acc.setEmail(saved.getEmail());
            acc.setFullName(saved.getFullName());
            acc.setPasswordHash(passwordEncoder.encode("Officer@2026"));
            acc.setRole("DEPARTMENT_OFFICER");
            acc.setDepartmentId(saved.getDepartmentId());
            acc.setDepartmentName(saved.getDepartmentName());
            acc.setCollegeId(saved.getCollegeId());
            acc.setCollegeName(saved.getCollegeName());
            acc.setAcademicDepartmentId(saved.getAcademicDepartmentId());
            acc.setAcademicDepartmentName(saved.getAcademicDepartmentName());
            acc.setStatus(saved.getStatus());
            userRepo.save(acc);
        }
        return saved;
    }

    @PutMapping("/{id}")
    public DepartmentOfficer update(@PathVariable Long id, @RequestBody DepartmentOfficer updates) {
        DepartmentOfficer existing = officerRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officer not found"));
        String oldStaffId = existing.getStaffId();
        String oldEmail = existing.getEmail();
        String nextStaffId = ValidationHelper.normalizeAndValidateDbuId(updates.getStaffId(), "Staff ID");
        String nextEmail = ValidationHelper.validateEmail(updates.getEmail());
        String nextName = ValidationHelper.validatePersonName(updates.getFullName(), "Full Name", true);
        String nextPhone = ValidationHelper.validatePhone(updates.getPhone());

        officerRepo.findByEmailIgnoreCaseOrStaffIdIgnoreCase(nextEmail, nextStaffId).ifPresent(other -> {
            if (!other.getId().equals(existing.getId())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Officer Staff ID or Email is already registered.");
            }
        });

        existing.setStaffId(nextStaffId);
        existing.setFullName(nextName);
        existing.setEmail(nextEmail);
        existing.setPhone(nextPhone);
        existing.setCollegeId(updates.getCollegeId());
        existing.setCollegeName(updates.getCollegeName());
        existing.setAcademicDepartmentId(updates.getAcademicDepartmentId());
        existing.setAcademicDepartmentName(updates.getAcademicDepartmentName());
        existing.setDepartmentId(updates.getDepartmentId() != null ? updates.getDepartmentId() : 0L);
        existing.setDepartmentName(updates.getDepartmentName());
        existing.setStatus(updates.getStatus());
        resolveAcademicAssignment(existing);
        DepartmentOfficer saved = officerRepo.save(existing);

        userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(oldEmail, oldStaffId)
                .or(() -> userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(saved.getEmail(), saved.getStaffId()))
                .ifPresent(acc -> {
            acc.setIdentifier(saved.getStaffId());
            acc.setEmail(saved.getEmail());
            acc.setFullName(saved.getFullName());
            acc.setDepartmentId(saved.getDepartmentId());
            acc.setDepartmentName(saved.getDepartmentName());
            acc.setCollegeId(saved.getCollegeId());
            acc.setCollegeName(saved.getCollegeName());
            acc.setAcademicDepartmentId(saved.getAcademicDepartmentId());
            acc.setAcademicDepartmentName(saved.getAcademicDepartmentName());
            acc.setStatus(saved.getStatus());
            userRepo.save(acc);
        });
        return saved;
    }

    private void resolveAcademicAssignment(DepartmentOfficer officer) {
        if (officer.getAcademicDepartmentId() != null) {
            AcademicDepartment dept = academicDeptRepo.findById(officer.getAcademicDepartmentId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected academic department does not exist"));
            if (officer.getCollegeId() != null && !dept.getCollege().getId().equals(officer.getCollegeId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected department does not belong to the selected college");
            }
            officer.setAcademicDepartmentName(dept.getName());
            officer.setCollegeId(dept.getCollege().getId());
            officer.setCollegeName(dept.getCollege().getName());
            if (officer.getDepartmentId() == null || officer.getDepartmentId() == 0L) {
                officer.setDepartmentId(dept.getId());
                officer.setDepartmentName(dept.getName());
            }
        } else if (officer.getCollegeId() != null) {
            College c = collegeRepo.findById(officer.getCollegeId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected college does not exist"));
            officer.setCollegeName(c.getName());
        }
    }
}
