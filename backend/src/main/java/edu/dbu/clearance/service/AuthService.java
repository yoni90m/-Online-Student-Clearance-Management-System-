package edu.dbu.clearance.service;

import edu.dbu.clearance.config.JwtService;
import edu.dbu.clearance.entity.AcademicDepartment;
import edu.dbu.clearance.entity.College;
import edu.dbu.clearance.entity.Student;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.AcademicDepartmentRepository;
import edu.dbu.clearance.repository.CollegeRepository;
import edu.dbu.clearance.repository.StudentRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Service
public class AuthService {

    private final UserAccountRepository userRepo;
    private final StudentRepository studentRepo;
    private final CollegeRepository collegeRepo;
    private final AcademicDepartmentRepository academicDeptRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserAccountRepository userRepo, StudentRepository studentRepo, CollegeRepository collegeRepo, AcademicDepartmentRepository academicDeptRepo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.studentRepo = studentRepo;
        this.collegeRepo = collegeRepo;
        this.academicDeptRepo = academicDeptRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public Map<String, Object> login(String emailOrId, String rawPassword) {
        String key = emailOrId == null ? "" : emailOrId.trim();
        UserAccount user = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(key, key, key)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid DBU credentials"));

        if (!passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid DBU credentials");
        }
        if (!"Active".equalsIgnoreCase(user.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is currently " + user.getStatus());
        }

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole());
        claims.put("identifier", user.getIdentifier());
        String token = jwtService.generateToken(user.getEmail(), claims);

        Map<String, Object> userDto = new HashMap<>();
        userDto.put("id", user.getId());
        userDto.put("role", user.getRole());
        userDto.put("roleLabel", switch (user.getRole()) {
            case "ADMIN" -> "Administrator";
            case "DEPARTMENT_OFFICER" -> "Department Officer";
            default -> "Student";
        });
        userDto.put("fullName", user.getFullName());
        userDto.put("email", user.getEmail());
        userDto.put("username", user.getUsername());
        userDto.put("identifier", user.getIdentifier());
        if ("STUDENT".equals(user.getRole())) {
            userDto.put("studentId", user.getIdentifier());
            studentRepo.findByStudentIdIgnoreCase(user.getIdentifier()).ifPresent(s -> {
                userDto.put("program", s.getProgram());
                userDto.put("faculty", s.getFaculty());
                userDto.put("department", s.getDepartment());
                userDto.put("collegeId", s.getCollegeId());
                userDto.put("departmentId", s.getDepartmentId());
                userDto.put("createdAt", s.getCreatedAt());
            });
        } else if ("DEPARTMENT_OFFICER".equals(user.getRole())) {
            userDto.put("departmentId", user.getDepartmentId());
            userDto.put("departmentName", user.getDepartmentName());
            userDto.put("collegeId", user.getCollegeId());
            userDto.put("collegeName", user.getCollegeName());
            userDto.put("academicDepartmentId", user.getAcademicDepartmentId());
            userDto.put("academicDepartmentName", user.getAcademicDepartmentName());
        }

        return Map.of("token", token, "user", userDto);
    }

    public synchronized String generateNextStudentId(String year) {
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
        return candidate;
    }

    public Student registerStudent(Map<String, String> body) {
        String entryYear = body.getOrDefault("entryYear", "2019");
        String requestedId = body.getOrDefault("studentId", "").trim().toUpperCase();
        String stuId = requestedId.isEmpty() || Boolean.parseBoolean(body.getOrDefault("autoGenerateId", "true"))
                ? generateNextStudentId(entryYear)
                : requestedId;
        String email = body.getOrDefault("email", "").trim();
        String rawUsername = body.getOrDefault("username", "").trim().toLowerCase();
        String username = rawUsername.isEmpty() ? stuId.toLowerCase() : rawUsername;
        if (studentRepo.findByStudentIdIgnoreCase(stuId).isPresent()) {
            stuId = generateNextStudentId(entryYear);
        }
        if (userRepo.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        String facultyName = body.getOrDefault("faculty", "").trim();
        String deptName = body.getOrDefault("department", "").trim();
        Long collegeId = null;
        Long departmentId = null;

        String rawCollegeId = body.getOrDefault("collegeId", "").trim();
        String rawDeptId = body.getOrDefault("departmentId", "").trim();
        if (!rawCollegeId.isEmpty()) {
            try {
                collegeId = Long.parseLong(rawCollegeId);
                College college = collegeRepo.findById(collegeId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected college does not exist"));
                facultyName = college.getName();
            } catch (NumberFormatException ignored) {}
        }
        if (!rawDeptId.isEmpty()) {
            try {
                departmentId = Long.parseLong(rawDeptId);
                AcademicDepartment dept = academicDeptRepo.findById(departmentId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected department does not exist"));
                if (collegeId != null && !dept.getCollege().getId().equals(collegeId)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected department does not belong to the selected college");
                }
                deptName = dept.getName();
                if (collegeId == null) {
                    collegeId = dept.getCollege().getId();
                    facultyName = dept.getCollege().getName();
                }
            } catch (NumberFormatException ignored) {}
        }

        Student s = new Student();
        s.setStudentId(stuId);
        s.setFirstName(body.getOrDefault("firstName", ""));
        s.setLastName(body.getOrDefault("lastName", ""));
        String fullName = body.getOrDefault("fullName", (s.getFirstName() + " " + s.getLastName()).trim());
        s.setFullName(fullName);
        s.setSex(body.getOrDefault("sex", ""));
        s.setEmail(email);
        s.setPhone(body.getOrDefault("phone", ""));
        s.setCollegeId(collegeId);
        s.setDepartmentId(departmentId);
        s.setFaculty(facultyName);
        s.setDepartment(deptName);
        s.setProgram(body.getOrDefault("program", ""));
        s.setClassYear(body.getOrDefault("classYear", body.getOrDefault("academicYear", "")));
        s.setAcademicYear(s.getClassYear());
        s.setStudyAcademicYear(body.getOrDefault("studyAcademicYear", "2025/2026"));
        s.setGraduationClass(body.getOrDefault("graduationClass", "2026"));
        s.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        Student saved = studentRepo.save(s);

        UserAccount acc = new UserAccount();
        acc.setIdentifier(stuId);
        acc.setUsername(username);
        acc.setEmail(email);
        acc.setFullName(fullName);
        acc.setPasswordHash(passwordEncoder.encode(body.getOrDefault("password", "Student@2026")));
        acc.setRole("STUDENT");
        acc.setDepartmentName(s.getFaculty());
        userRepo.save(acc);

        return saved;
    }

    public Map<String, Object> changePassword(String email, String currentPwd, String newPwd) {
        UserAccount user = userRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!passwordEncoder.matches(currentPwd, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(newPwd));
        userRepo.save(user);
        return Map.of("success", true);
    }

    public Map<String, Object> recoverPassword(String emailOrId) {
        String key = emailOrId == null ? "" : emailOrId.trim();
        UserAccount user = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(key, key, key)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found for " + emailOrId));
        return Map.of("sentTo", user.getEmail(), "resetCode", "DBU-8421");
    }

    public Map<String, Object> adminResetPassword(String identifierOrEmail, String newPassword) {
        String key = identifierOrEmail == null ? "" : identifierOrEmail.trim();
        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be at least 6 characters");
        }
        UserAccount user = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(key, key, key)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No actor account found for " + identifierOrEmail));
        user.setPasswordHash(passwordEncoder.encode(newPassword.trim()));
        userRepo.save(user);
        return Map.of(
                "success", true,
                "identifier", user.getIdentifier(),
                "fullName", user.getFullName(),
                "email", user.getEmail()
        );
    }
}
