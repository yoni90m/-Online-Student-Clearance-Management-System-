package edu.dbu.clearance;

import edu.dbu.clearance.config.JwtService;
import edu.dbu.clearance.entity.Student;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.AcademicDepartmentRepository;
import edu.dbu.clearance.repository.CollegeRepository;
import edu.dbu.clearance.repository.StudentRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.AuthService;
import edu.dbu.clearance.service.ValidationHelper;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ValidationAndRegistrationTest {

    @Test
    void validationHelperShouldAcceptValidDbuIdsAndRejectNonDbuIds() {
        assertEquals("DBU1501580", ValidationHelper.normalizeAndValidateDbuId("  dbu1501580 ", "Student ID"));
        assertEquals("DBU190001", ValidationHelper.normalizeAndValidateDbuId("DBU190001", "Student ID"));

        assertThrows(ResponseStatusException.class, () -> ValidationHelper.normalizeAndValidateDbuId("1501580", "Student ID"));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.normalizeAndValidateDbuId("STU1501580", "Student ID"));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.normalizeAndValidateDbuId("DBU12", "Student ID"));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.normalizeAndValidateDbuId("DBUABCDEF", "Student ID"));
    }

    @Test
    void validationHelperShouldRequireLettersForNamesAndTextFields() {
        assertEquals("Selamawit", ValidationHelper.validatePersonName("Selamawit", "First Name", false));
        assertEquals("W/ro Tigist Bekele", ValidationHelper.validatePersonName("W/ro Tigist Bekele", "Head Name", true));
        assertEquals("B.Sc. Software Engineering", ValidationHelper.validateTextName("B.Sc. Software Engineering", "Program", 2, 150));

        assertThrows(ResponseStatusException.class, () -> ValidationHelper.validatePersonName("Selam123", "First Name", false));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.validatePersonName("12345", "First Name", false));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.validatePersonName("@@@", "First Name", false));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.validateLettersOnlyText("Software123", "Program", 2, 150));
        assertThrows(ResponseStatusException.class, () -> ValidationHelper.validateLettersOnlyText("123456", "College name", 2, 180));
    }

    @Test
    void registerStudentShouldRejectUnissuedAlreadyRegisteredMismatchedOrInvalidInputs() {
        UserAccountRepository userRepo = mock(UserAccountRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        CollegeRepository collegeRepo = mock(CollegeRepository.class);
        AcademicDepartmentRepository acadRepo = mock(AcademicDepartmentRepository.class);
        AuthService authService = new AuthService(userRepo, studentRepo, collegeRepo, acadRepo, new BCryptPasswordEncoder(), new JwtService());

        Map<String, String> emptyIdBody = baseRegistrationPayload("");
        ResponseStatusException emptyIdEx = assertThrows(ResponseStatusException.class, () -> authService.registerStudent(emptyIdBody));
        assertEquals(400, emptyIdEx.getStatusCode().value());

        Map<String, String> invalidIdBody = baseRegistrationPayload("ABC12345");
        ResponseStatusException badIdEx = assertThrows(ResponseStatusException.class, () -> authService.registerStudent(invalidIdBody));
        assertEquals(400, badIdEx.getStatusCode().value());

        // Non-student / ID not issued by Admin -> 403 Forbidden
        when(studentRepo.findByStudentIdIgnoreCase("DBU199999")).thenReturn(Optional.empty());
        Map<String, String> unissuedBody = baseRegistrationPayload("DBU199999");
        ResponseStatusException unissuedEx = assertThrows(ResponseStatusException.class, () -> authService.registerStudent(unissuedBody));
        assertEquals(403, unissuedEx.getStatusCode().value());
        Map<String, Object> verifyUnissued = authService.verifyIssuedStudentId("DBU199999");
        assertEquals(false, verifyUnissued.get("eligible"));
        assertEquals("NOT_ISSUED", verifyUnissued.get("status"));

        // Already claimed / registered ID -> 409 Conflict
        Student existingClaimed = new Student();
        existingClaimed.setId(1L);
        existingClaimed.setStudentId("DBU1501580");
        when(studentRepo.findByStudentIdIgnoreCase("DBU1501580")).thenReturn(Optional.of(existingClaimed));
        when(userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase("DBU1501580", "DBU1501580", "DBU1501580"))
                .thenReturn(Optional.of(new UserAccount()));
        Map<String, String> dupIdBody = baseRegistrationPayload("DBU1501580");
        ResponseStatusException dupEx = assertThrows(ResponseStatusException.class, () -> authService.registerStudent(dupIdBody));
        assertEquals(409, dupEx.getStatusCode().value());

        // Admin-issued student with numeric name or mismatched name
        Student issued = new Student();
        issued.setId(99L);
        issued.setStudentId("DBU190099");
        issued.setFirstName("Selamawit");
        issued.setLastName("Tadesse");
        issued.setFullName("Selamawit Tadesse");
        when(studentRepo.findByStudentIdIgnoreCase("DBU190099")).thenReturn(Optional.of(issued));
        when(userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase("DBU190099", "DBU190099", "DBU190099"))
                .thenReturn(Optional.empty());

        Map<String, String> numericNameBody = baseRegistrationPayload("DBU190099");
        numericNameBody.put("firstName", "Selam99");
        ResponseStatusException nameEx = assertThrows(ResponseStatusException.class, () -> authService.registerStudent(numericNameBody));
        assertEquals(400, nameEx.getStatusCode().value());

        Map<String, String> wrongPersonBody = baseRegistrationPayload("DBU190099");
        wrongPersonBody.put("firstName", "Abebe");
        ResponseStatusException mismatchEx = assertThrows(ResponseStatusException.class, () -> authService.registerStudent(wrongPersonBody));
        assertEquals(403, mismatchEx.getStatusCode().value());
    }

    @Test
    void registerStudentShouldSucceedForVerifiedAdminIssuedStudentId() {
        UserAccountRepository userRepo = mock(UserAccountRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        CollegeRepository collegeRepo = mock(CollegeRepository.class);
        AcademicDepartmentRepository acadRepo = mock(AcademicDepartmentRepository.class);
        AuthService authService = new AuthService(userRepo, studentRepo, collegeRepo, acadRepo, new BCryptPasswordEncoder(), new JwtService());

        Student issued = new Student();
        issued.setId(99L);
        issued.setStudentId("DBU190099");
        issued.setFirstName("Selamawit");
        issued.setLastName("Tadesse");
        issued.setFullName("Selamawit Tadesse");
        issued.setAccountStatus("Active");

        when(studentRepo.findByStudentIdIgnoreCase("DBU190099")).thenReturn(Optional.of(issued));
        when(userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(anyString(), anyString(), anyString())).thenReturn(Optional.empty());
        when(studentRepo.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(userRepo.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(studentRepo.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepo.save(any(UserAccount.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> verifyOk = authService.verifyIssuedStudentId("dbu190099");
        assertEquals(true, verifyOk.get("eligible"));

        Student saved = authService.registerStudent(baseRegistrationPayload("dbu190099"));
        assertEquals("DBU190099", saved.getStudentId());
        assertEquals("Selamawit Tadesse", saved.getFullName());
        assertTrue(saved.isRegistered());
    }

    @Test
    void registerStudentShouldAllowStudentToFillNameAndInfoWhenAdminIssuedIdOnly() {
        UserAccountRepository userRepo = mock(UserAccountRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        CollegeRepository collegeRepo = mock(CollegeRepository.class);
        AcademicDepartmentRepository acadRepo = mock(AcademicDepartmentRepository.class);
        AuthService authService = new AuthService(userRepo, studentRepo, collegeRepo, acadRepo, new BCryptPasswordEncoder(), new JwtService());

        // Admin issued only the Student ID (firstName, lastName, fullName, email left null)
        Student idOnlyIssued = new Student();
        idOnlyIssued.setId(105L);
        idOnlyIssued.setStudentId("DBU190555");
        idOnlyIssued.setAccountStatus("Active");

        when(studentRepo.findByStudentIdIgnoreCase("DBU190555")).thenReturn(Optional.of(idOnlyIssued));
        when(userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(anyString(), anyString(), anyString())).thenReturn(Optional.empty());
        when(studentRepo.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(userRepo.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(studentRepo.save(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));
        when(userRepo.save(any(UserAccount.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> verifyOk = authService.verifyIssuedStudentId("DBU190555");
        assertEquals(true, verifyOk.get("eligible"));

        Student saved = authService.registerStudent(baseRegistrationPayload("DBU190555"));
        assertEquals("DBU190555", saved.getStudentId());
        assertEquals("Selamawit", saved.getFirstName());
        assertEquals("Tadesse", saved.getLastName());
        assertEquals("Selamawit Tadesse", saved.getFullName());
        assertTrue(saved.isRegistered());
    }

    private Map<String, String> baseRegistrationPayload(String studentId) {
        Map<String, String> body = new HashMap<>();
        body.put("studentId", studentId);
        body.put("firstName", "Selamawit");
        body.put("lastName", "Tadesse");
        body.put("sex", "Female");
        body.put("username", "selamawit.new");
        body.put("email", "selamawit.new@student.dbu.edu.et");
        body.put("phone", "+251 91 234 5678");
        body.put("faculty", "College of Computing");
        body.put("department", "Software Engineering");
        body.put("program", "B.Sc. Software Engineering");
        body.put("classYear", "Year 4 (Graduating)");
        body.put("password", "Student@2026");
        return body;
    }
}
