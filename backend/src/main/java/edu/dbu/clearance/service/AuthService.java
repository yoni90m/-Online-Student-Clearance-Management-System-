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
        String requestedId = body.getOrDefault("studentId", "").trim();
        String stuId;
        if (requestedId.isEmpty()) {
            if (Boolean.parseBoolean(body.getOrDefault("autoGenerateId", "false"))) {
                stuId = generateNextStudentId(entryYear);
            } else {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student ID is required.");
            }
        } else {
            stuId = ValidationHelper.normalizeAndValidateDbuId(requestedId, "Student ID");
        }

        if (studentRepo.findByStudentIdIgnoreCase(stuId).isPresent()
                || userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(stuId, stuId, stuId).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student ID " + stuId + " is already registered. Each student must have a unique DBU ID.");
        }

        String firstName = ValidationHelper.validatePersonName(body.get("firstName"), "First Name", false);
        String lastName = ValidationHelper.validatePersonName(body.get("lastName"), "Last Name", false);
        String rawFullName = body.getOrDefault("fullName", "").trim();
        String fullName = rawFullName.isEmpty()
                ? (firstName + " " + lastName).trim()
                : ValidationHelper.validatePersonName(rawFullName, "Full Name", false);

        String sex = body.getOrDefault("sex", "").trim();
        if (!"Female".equalsIgnoreCase(sex) && !"Male".equalsIgnoreCase(sex)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sex must be Female or Male.");
        }
        sex = "Female".equalsIgnoreCase(sex) ? "Female" : "Male";

        String email = ValidationHelper.validateEmail(body.get("email"));
        String phone = ValidationHelper.validatePhone(body.get("phone"));
        String rawUsername = body.getOrDefault("username", "").trim().toLowerCase();
        String username = ValidationHelper.validateUsername(rawUsername.isEmpty() ? stuId.toLowerCase() : rawUsername);
        String program = ValidationHelper.validateTextName(body.get("program"), "Program", 2, 150);
        String classYear = body.getOrDefault("classYear", body.getOrDefault("academicYear", "")).trim();
        if (classYear.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Class / Year is required.");
        }
        String rawPassword = ValidationHelper.validatePassword(body.getOrDefault("password", ""));

        if (studentRepo.findByEmailIgnoreCase(email).isPresent() || userRepo.findByEmailIgnoreCase(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        if (userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(username, username, username).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already taken");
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
            } catch (NumberFormatException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid college selection");
            }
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
            } catch (NumberFormatException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid department selection");
            }
        }
        if (collegeId == null && facultyName.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "College selection is required.");
        }

        Student s = new Student();
        s.setStudentId(stuId);
        s.setFirstName(firstName);
        s.setLastName(lastName);
        s.setFullName(fullName);
        s.setSex(sex);
        s.setEmail(email);
        s.setPhone(phone);
        s.setCollegeId(collegeId);
        s.setDepartmentId(departmentId);
        s.setFaculty(facultyName);
        s.setDepartment(deptName);
        s.setProgram(program);
        s.setClassYear(classYear);
        s.setAcademicYear(classYear);
        s.setStudyAcademicYear(body.getOrDefault("studyAcademicYear", "2025/2026"));
        s.setGraduationClass(body.getOrDefault("graduationClass", "2026"));
        s.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        Student saved = studentRepo.save(s);

        UserAccount acc = new UserAccount();
        acc.setIdentifier(stuId);
        acc.setUsername(username);
        acc.setEmail(email);
        acc.setFullName(fullName);
        acc.setPasswordHash(passwordEncoder.encode(rawPassword));
        acc.setRole("STUDENT");
        acc.setCollegeId(collegeId);
        acc.setCollegeName(facultyName);
        acc.setAcademicDepartmentId(departmentId);
        acc.setAcademicDepartmentName(deptName);
        acc.setDepartmentName(s.getFaculty());
        userRepo.save(acc);

        return saved;
    }

    public Map<String, Object> changePassword(String email, String currentPwd, String newPwd) {
        String validNewPwd = ValidationHelper.validatePassword(newPwd);
        UserAccount user = userRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (!passwordEncoder.matches(currentPwd, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(validNewPwd));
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
