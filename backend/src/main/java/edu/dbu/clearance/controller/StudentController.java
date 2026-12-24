package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.Student;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.StudentRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.AuthService;
import edu.dbu.clearance.service.ValidationHelper;
import io.jsonwebtoken.Claims;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private final StudentRepository studentRepo;
    private final UserAccountRepository userRepo;
    private final ActivityLogRepository activityRepo;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;

    public StudentController(StudentRepository studentRepo, UserAccountRepository userRepo, ActivityLogRepository activityRepo, PasswordEncoder passwordEncoder, AuthService authService) {
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.activityRepo = activityRepo;
        this.passwordEncoder = passwordEncoder;
        this.authService = authService;
    }

    @GetMapping
    public List<Student> getAll(Authentication auth) {
        if (auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_DEPARTMENT_OFFICER".equals(a.getAuthority()))) {
            UserAccount officer = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(auth.getName(), auth.getName(), auth.getName()).orElse(null);
            if (officer != null && officer.getAcademicDepartmentId() != null) {
                Long acadId = officer.getAcademicDepartmentId();
                return studentRepo.findAll().stream()
                        .filter(s -> acadId.equals(s.getDepartmentId()))
                        .toList();
            }
        }
        return studentRepo.findAll();
    }

    @PostMapping
    public Student create(@RequestBody Student s) {
        String rawSid = s.getStudentId() == null ? "" : s.getStudentId().trim();
        String sid = rawSid.isEmpty()
                ? authService.generateNextStudentId("2019")
                : ValidationHelper.normalizeAndValidateDbuId(rawSid, "Student ID");

        if (studentRepo.findByStudentIdIgnoreCase(sid).isPresent()
                || userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(sid, sid, sid).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student ID " + sid + " already exists.");
        }
        s.setStudentId(sid);

        if (s.getFirstName() != null && !s.getFirstName().isBlank()) {
            s.setFirstName(ValidationHelper.validatePersonName(s.getFirstName(), "First Name", false));
        }
        if (s.getLastName() != null && !s.getLastName().isBlank()) {
            s.setLastName(ValidationHelper.validatePersonName(s.getLastName(), "Last Name", false));
        }
        String computedFull = (s.getFullName() == null || s.getFullName().isBlank())
                ? ((s.getFirstName() != null ? s.getFirstName() : "") + " " + (s.getLastName() != null ? s.getLastName() : "")).trim()
                : s.getFullName();
        s.setFullName(ValidationHelper.validatePersonName(computedFull, "Full Name", false));
        s.setEmail(ValidationHelper.validateEmail(s.getEmail()));
        if (studentRepo.findByEmailIgnoreCase(s.getEmail()).isPresent() || userRepo.findByEmailIgnoreCase(s.getEmail()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered.");
        }
        s.setPhone(ValidationHelper.validatePhone(s.getPhone()));
        if (s.getProgram() != null && !s.getProgram().isBlank()) {
            s.setProgram(ValidationHelper.validateTextName(s.getProgram(), "Program", 2, 150));
        }
        if (s.getCreatedAt() == null || s.getCreatedAt().isBlank()) {
            s.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        }
        Student saved = studentRepo.save(s);

        if (userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(saved.getEmail(), saved.getStudentId()).isEmpty()) {
            UserAccount acc = new UserAccount();
            acc.setIdentifier(saved.getStudentId());
            acc.setUsername(saved.getStudentId().toLowerCase());
            acc.setEmail(saved.getEmail());
            acc.setFullName(saved.getFullName());
            acc.setPasswordHash(passwordEncoder.encode("Student@2026"));
            acc.setRole("STUDENT");
            acc.setCollegeId(saved.getCollegeId());
            acc.setCollegeName(saved.getFaculty());
            acc.setAcademicDepartmentId(saved.getDepartmentId());
            acc.setAcademicDepartmentName(saved.getDepartment());
            acc.setDepartmentName(saved.getFaculty());
            userRepo.save(acc);
        }

        ActivityLog log = new ActivityLog();
        log.setActor("Registrar / Admin");
        log.setAction("Registered student " + saved.getFullName() + " (" + saved.getStudentId() + ")");
        log.setStatus("Approved");
        log.setTime(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        activityRepo.save(log);

        return saved;
    }

    @PutMapping("/{id}")
    public Student update(@PathVariable Long id, @RequestBody Student updates, Authentication auth) {
        Student existing = studentRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        boolean isStudent = auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_STUDENT".equals(a.getAuthority()));
        if (isStudent) {
            String myId = auth.getDetails() instanceof Claims c ? String.valueOf(c.get("identifier")) : "";
            if (!existing.getStudentId().equalsIgnoreCase(myId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own profile.");
            }
            // Students may only update their own contact details
            if (updates.getPhone() != null && !updates.getPhone().isBlank()) {
                existing.setPhone(ValidationHelper.validatePhone(updates.getPhone()));
            }
            if (updates.getAddress() != null) existing.setAddress(updates.getAddress().trim());
            if (updates.getEmergencyContact() != null) existing.setEmergencyContact(updates.getEmergencyContact().trim());
            return studentRepo.save(existing);
        }
        if (updates.getStudentId() != null && !updates.getStudentId().isBlank()) {
            String nextSid = ValidationHelper.normalizeAndValidateDbuId(updates.getStudentId(), "Student ID");
            if (!nextSid.equalsIgnoreCase(existing.getStudentId())
                    && studentRepo.findByStudentIdIgnoreCase(nextSid).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Student ID " + nextSid + " already exists.");
            }
            existing.setStudentId(nextSid);
        }
        if (updates.getFirstName() != null && !updates.getFirstName().isBlank()) {
            existing.setFirstName(ValidationHelper.validatePersonName(updates.getFirstName(), "First Name", false));
        }
        if (updates.getLastName() != null && !updates.getLastName().isBlank()) {
            existing.setLastName(ValidationHelper.validatePersonName(updates.getLastName(), "Last Name", false));
        }
        if (updates.getFullName() != null && !updates.getFullName().isBlank()) {
            existing.setFullName(ValidationHelper.validatePersonName(updates.getFullName(), "Full Name", false));
        }
        if (updates.getSex() != null) existing.setSex(updates.getSex());
        if (updates.getEmail() != null && !updates.getEmail().isBlank()) {
            String validEmail = ValidationHelper.validateEmail(updates.getEmail());
            studentRepo.findByEmailIgnoreCase(validEmail).ifPresent(other -> {
                if (!other.getId().equals(existing.getId())) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered.");
                }
            });
            existing.setEmail(validEmail);
        }
        if (updates.getPhone() != null && !updates.getPhone().isBlank()) {
            existing.setPhone(ValidationHelper.validatePhone(updates.getPhone()));
        }
        if (updates.getCollegeId() != null) existing.setCollegeId(updates.getCollegeId());
        if (updates.getDepartmentId() != null) existing.setDepartmentId(updates.getDepartmentId());
        if (updates.getFaculty() != null) existing.setFaculty(updates.getFaculty());
        if (updates.getDepartment() != null) existing.setDepartment(updates.getDepartment());
        if (updates.getProgram() != null && !updates.getProgram().isBlank()) {
            existing.setProgram(ValidationHelper.validateTextName(updates.getProgram(), "Program", 2, 150));
        }
        if (updates.getClassYear() != null) existing.setClassYear(updates.getClassYear());
        if (updates.getAcademicYear() != null) existing.setAcademicYear(updates.getAcademicYear());
        if (updates.getStudyAcademicYear() != null) existing.setStudyAcademicYear(updates.getStudyAcademicYear());
        if (updates.getAddress() != null) existing.setAddress(updates.getAddress());
        if (updates.getEmergencyContact() != null) existing.setEmergencyContact(updates.getEmergencyContact());
        if (updates.getAccountStatus() != null) existing.setAccountStatus(updates.getAccountStatus());
        return studentRepo.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        studentRepo.deleteById(id);
    }
}
