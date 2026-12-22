package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.Student;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.StudentRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.AuthService;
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
        String sid = s.getStudentId() == null ? "" : s.getStudentId().trim().toUpperCase();
        if (sid.isEmpty()) {
            sid = authService.generateNextStudentId("2019");
        } else if (studentRepo.findByStudentIdIgnoreCase(sid).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student ID already exists");
        }
        s.setStudentId(sid);
        if (s.getFullName() == null || s.getFullName().isBlank()) {
            s.setFullName(((s.getFirstName() != null ? s.getFirstName() : "") + " " + (s.getLastName() != null ? s.getLastName() : "")).trim());
        }
        if (s.getCreatedAt() == null || s.getCreatedAt().isBlank()) {
            s.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        }
        Student saved = studentRepo.save(s);

        if (userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(saved.getEmail(), saved.getStudentId()).isEmpty()) {
            UserAccount acc = new UserAccount();
            acc.setIdentifier(saved.getStudentId());
            acc.setEmail(saved.getEmail());
            acc.setFullName(saved.getFullName());
            acc.setPasswordHash(passwordEncoder.encode("Student@2026"));
            acc.setRole("STUDENT");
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
            if (updates.getPhone() != null) existing.setPhone(updates.getPhone());
            if (updates.getAddress() != null) existing.setAddress(updates.getAddress());
            if (updates.getEmergencyContact() != null) existing.setEmergencyContact(updates.getEmergencyContact());
            return studentRepo.save(existing);
        }
        if (updates.getStudentId() != null) existing.setStudentId(updates.getStudentId());
        if (updates.getFirstName() != null) existing.setFirstName(updates.getFirstName());
        if (updates.getLastName() != null) existing.setLastName(updates.getLastName());
        if (updates.getFullName() != null) existing.setFullName(updates.getFullName());
        if (updates.getSex() != null) existing.setSex(updates.getSex());
        if (updates.getEmail() != null) existing.setEmail(updates.getEmail());
        if (updates.getPhone() != null) existing.setPhone(updates.getPhone());
        if (updates.getFaculty() != null) existing.setFaculty(updates.getFaculty());
        if (updates.getDepartment() != null) existing.setDepartment(updates.getDepartment());
        if (updates.getProgram() != null) existing.setProgram(updates.getProgram());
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
