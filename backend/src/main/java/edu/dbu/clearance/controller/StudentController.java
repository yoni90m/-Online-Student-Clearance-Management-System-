package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.Student;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.StudentRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.ValidationHelper;
import io.jsonwebtoken.Claims;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private final StudentRepository studentRepo;
    private final UserAccountRepository userRepo;
    private final ActivityLogRepository activityRepo;

    public StudentController(StudentRepository studentRepo, UserAccountRepository userRepo, ActivityLogRepository activityRepo) {
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.activityRepo = activityRepo;
    }

    @GetMapping
    public List<Student> getAll(Authentication auth) {
        Set<String> registeredIds = userRepo.findAll().stream()
                .map(u -> u.getIdentifier() == null ? "" : u.getIdentifier().trim().toUpperCase())
                .collect(Collectors.toSet());

        List<Student> list = studentRepo.findAll();
        boolean isStudent = auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_STUDENT".equals(a.getAuthority()));
        if (isStudent) {
            String myId = auth.getDetails() instanceof Claims c ? String.valueOf(c.get("identifier")) : "";
            list = list.stream()
                    .filter(s -> s.getStudentId() != null && s.getStudentId().equalsIgnoreCase(myId))
                    .toList();
        } else if (auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_DEPARTMENT_OFFICER".equals(a.getAuthority()))) {
            UserAccount officer = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(auth.getName(), auth.getName(), auth.getName()).orElse(null);
            if (officer != null && officer.getAcademicDepartmentId() != null) {
                Long acadId = officer.getAcademicDepartmentId();
                list = list.stream()
                        .filter(s -> acadId.equals(s.getDepartmentId()))
                        .toList();
            }
        }
        list.forEach(s -> s.setRegistered(registeredIds.contains(s.getStudentId() == null ? "" : s.getStudentId().trim().toUpperCase())));
        return list;
    }

    @GetMapping("/next-id")
    public synchronized Map<String, String> generateAdminStudentId(@RequestParam(defaultValue = "2019") String year) {
        String rawYear = year == null ? "" : year.replaceAll("\\D", "");
        String yy = rawYear.length() >= 2 ? rawYear.substring(rawYear.length() - 2) : "19";
        String prefix = "DBU" + yy;
        int nextSeq = 1;
        for (Student existing : studentRepo.findAll()) {
            String sid = existing.getStudentId() == null ? "" : existing.getStudentId().trim().toUpperCase();
            if (sid.startsWith(prefix)) {
                String tail = sid.substring(prefix.length()).replaceAll("\\D", "");
                if (!tail.isEmpty()) {
                    try {
                        int val = Integer.parseInt(tail);
                        if (val >= nextSeq) nextSeq = val + 1;
                    } catch (NumberFormatException ignored) {}
                }
            }
        }
        String candidate;
        do {
            candidate = String.format("%s%04d", prefix, nextSeq++);
        } while (studentRepo.findByStudentIdIgnoreCase(candidate).isPresent()
                || userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(candidate, candidate, candidate).isPresent());
        return Map.of("studentId", candidate, "year", year);
    }

    @PostMapping
    public Student create(@RequestBody Student s) {
        String sid = ValidationHelper.normalizeAndValidateDbuId(s.getStudentId(), "Student ID");

        if (studentRepo.findByStudentIdIgnoreCase(sid).isPresent()
                || userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(sid, sid, sid).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student ID " + sid + " already exists.");
        }
        s.setStudentId(sid);

        if (s.getFirstName() != null && !s.getFirstName().isBlank()) {
            s.setFirstName(ValidationHelper.validatePersonName(s.getFirstName(), "First Name", false));
        } else {
            s.setFirstName(null);
        }
        if (s.getLastName() != null && !s.getLastName().isBlank()) {
            s.setLastName(ValidationHelper.validatePersonName(s.getLastName(), "Last Name", false));
        } else {
            s.setLastName(null);
        }
        String computedFull = (s.getFullName() == null || s.getFullName().isBlank())
                ? ((s.getFirstName() != null ? s.getFirstName() : "") + " " + (s.getLastName() != null ? s.getLastName() : "")).trim()
                : s.getFullName();
        if (!computedFull.isBlank()) {
            s.setFullName(ValidationHelper.validatePersonName(computedFull, "Full Name", false));
        } else {
            s.setFullName(null);
        }

        if (s.getEmail() != null && !s.getEmail().isBlank()) {
            s.setEmail(ValidationHelper.validateEmail(s.getEmail()));
            if (studentRepo.findByEmailIgnoreCase(s.getEmail()).isPresent() || userRepo.findByEmailIgnoreCase(s.getEmail()).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered.");
            }
        } else {
            s.setEmail(null);
        }

        if (s.getPhone() != null && !s.getPhone().isBlank()) {
            s.setPhone(ValidationHelper.validatePhone(s.getPhone()));
        } else {
            s.setPhone(null);
        }

        if (s.getProgram() != null && !s.getProgram().isBlank()) {
            s.setProgram(ValidationHelper.validateLettersOnlyText(s.getProgram(), "Program", 2, 150));
        } else {
            s.setProgram(null);
        }

        if (s.getCreatedAt() == null || s.getCreatedAt().isBlank()) {
            s.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        }
        Student saved = studentRepo.save(s);
        saved.setRegistered(userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(saved.getStudentId(), saved.getStudentId(), saved.getStudentId()).isPresent());

        ActivityLog log = new ActivityLog();
        log.setActor("Registrar / Admin");
        String label = saved.getFullName() != null && !saved.getFullName().isBlank()
                ? saved.getFullName() + " (" + saved.getStudentId() + ")"
                : saved.getStudentId();
        log.setAction("Issued Student ID " + label);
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
        String oldStudentId = existing.getStudentId();
        String oldEmail = existing.getEmail();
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
            existing.setProgram(ValidationHelper.validateLettersOnlyText(updates.getProgram(), "Program", 2, 150));
        }
        if (updates.getClassYear() != null) existing.setClassYear(updates.getClassYear());
        if (updates.getAcademicYear() != null) existing.setAcademicYear(updates.getAcademicYear());
        if (updates.getStudyAcademicYear() != null) existing.setStudyAcademicYear(updates.getStudyAcademicYear());
        if (updates.getAddress() != null) existing.setAddress(updates.getAddress());
        if (updates.getEmergencyContact() != null) existing.setEmergencyContact(updates.getEmergencyContact());
        if (updates.getAccountStatus() != null) existing.setAccountStatus(updates.getAccountStatus());
        Student saved = studentRepo.save(existing);

        userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(oldEmail != null ? oldEmail : "", oldStudentId)
                .or(() -> userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(saved.getStudentId(), saved.getStudentId(), saved.getStudentId()))
                .ifPresent(acc -> {
                    acc.setIdentifier(saved.getStudentId());
                    if (saved.getEmail() != null && !saved.getEmail().isBlank()) acc.setEmail(saved.getEmail());
                    if (saved.getFullName() != null && !saved.getFullName().isBlank()) acc.setFullName(saved.getFullName());
                    acc.setCollegeId(saved.getCollegeId());
                    acc.setCollegeName(saved.getFaculty());
                    acc.setAcademicDepartmentId(saved.getDepartmentId());
                    acc.setAcademicDepartmentName(saved.getDepartment());
                    acc.setDepartmentName(saved.getFaculty());
                    if (saved.getAccountStatus() != null && !saved.getAccountStatus().isBlank()) {
                        acc.setStatus(saved.getAccountStatus());
                    }
                    userRepo.save(acc);
                });
        saved.setRegistered(userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(saved.getStudentId(), saved.getStudentId(), saved.getStudentId()).isPresent());
        return saved;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        Student s = studentRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        if (s.getEmail() != null && !s.getEmail().isBlank()) {
            userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCase(s.getEmail(), s.getStudentId())
                    .ifPresent(userRepo::delete);
        } else {
            userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(s.getStudentId(), s.getStudentId(), s.getStudentId())
                    .ifPresent(userRepo::delete);
        }
        studentRepo.deleteById(id);
    }
}
