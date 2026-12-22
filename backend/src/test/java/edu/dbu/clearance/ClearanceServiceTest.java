package edu.dbu.clearance;

import edu.dbu.clearance.config.JwtService;
import edu.dbu.clearance.entity.*;
import edu.dbu.clearance.repository.*;
import edu.dbu.clearance.service.ClearanceService;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ClearanceServiceTest {

    @Test
    void jwtTokenShouldGenerateAndParseClaims() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "DbuClearanceTestSecretKeyForJwtSigning2026ProductionReady");
        ReflectionTestUtils.setField(jwtService, "expirationMs", 3600000L);

        String token = jwtService.generateToken("selamawit.tadesse@student.dbu.edu.et",
                Map.of("role", "STUDENT", "identifier", "DBU-1504-22"));
        var claims = jwtService.parseToken(token);

        assertEquals("selamawit.tadesse@student.dbu.edu.et", claims.getSubject());
        assertEquals("STUDENT", claims.get("role"));
        assertEquals("DBU-1504-22", claims.get("identifier"));
    }

    @Test
    void passwordEncoderShouldHashAndMatch() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String hash = encoder.encode("Student@2026");
        assertNotEquals("Student@2026", hash);
        assertTrue(encoder.matches("Student@2026", hash));
        assertFalse(encoder.matches("WrongPwd", hash));
    }

    @Test
    void approveShouldFailWhenStudentHasUnreturnedMaterial() {
        ClearanceRequestRepository clearanceRepo = mock(ClearanceRequestRepository.class);
        DepartmentRepository deptRepo = mock(DepartmentRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        DepartmentOfficerRepository officerRepo = mock(DepartmentOfficerRepository.class);
        LentMaterialRepository materialRepo = mock(LentMaterialRepository.class);
        NotificationRepository notifRepo = mock(NotificationRepository.class);
        ActivityLogRepository activityRepo = mock(ActivityLogRepository.class);

        ClearanceService service = new ClearanceService(clearanceRepo, deptRepo, studentRepo, officerRepo, materialRepo, notifRepo, activityRepo, mock(ClearanceSettingsRepository.class));

        ClearanceRequest req = new ClearanceRequest();
        req.setId(1L);
        req.setStudentId("DBU-1504-22");
        req.setStudentName("Selamawit Tadesse");
        DepartmentReview drmReview = new DepartmentReview();
        drmReview.setDepartmentId(4L);
        drmReview.setDepartmentName("Student Dormitory & Housing");
        drmReview.setStatus("Pending");
        req.setDepartmentReviews(List.of(drmReview));

        LentMaterial unreturnedKey = new LentMaterial();
        unreturnedKey.setItemName("Room 208 Spare Key");
        unreturnedKey.setStatus("Unreturned");

        when(clearanceRepo.findById(1L)).thenReturn(Optional.of(req));
        when(materialRepo.findByDepartmentIdAndStudentIdIgnoreCase(4L, "DBU-1504-22"))
                .thenReturn(List.of(unreturnedKey));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.reviewDepartment(1L, 4L, "Approved", "Trying to approve", "Yohannes Alemu"));
        assertEquals(409, ex.getStatusCode().value());
    }

    @Test
    void approveAllDepartmentsShouldMarkFullyClearedAndArchive() {
        ClearanceRequestRepository clearanceRepo = mock(ClearanceRequestRepository.class);
        DepartmentRepository deptRepo = mock(DepartmentRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        DepartmentOfficerRepository officerRepo = mock(DepartmentOfficerRepository.class);
        LentMaterialRepository materialRepo = mock(LentMaterialRepository.class);
        NotificationRepository notifRepo = mock(NotificationRepository.class);
        ActivityLogRepository activityRepo = mock(ActivityLogRepository.class);

        ClearanceService service = new ClearanceService(clearanceRepo, deptRepo, studentRepo, officerRepo, materialRepo, notifRepo, activityRepo, mock(ClearanceSettingsRepository.class));

        ClearanceRequest req = new ClearanceRequest();
        req.setId(2L);
        req.setStudentId("DBU-1501-92");
        req.setStudentName("Abebe Kebede");
        DepartmentReview libReview = new DepartmentReview();
        libReview.setDepartmentId(1L);
        libReview.setDepartmentName("DBU Main Library");
        libReview.setStatus("Pending");
        req.setDepartmentReviews(List.of(libReview));

        when(clearanceRepo.findById(2L)).thenReturn(Optional.of(req));
        when(materialRepo.findByDepartmentIdAndStudentIdIgnoreCase(1L, "DBU-1501-92")).thenReturn(List.of());
        when(clearanceRepo.save(any(ClearanceRequest.class))).thenAnswer(inv -> inv.getArgument(0));

        ClearanceRequest updated = service.reviewDepartment(2L, 1L, "Approved", "All books returned", "Tigist Bekele");

        assertEquals("Fully Cleared", updated.getOverallStatus());
        assertTrue(updated.isRegistrarArchived());
        assertNotNull(updated.getCertificateNo());
    }

    @Test
    void submitRequestShouldRouteToAssignedDepartmentOfficer() {
        ClearanceRequestRepository clearanceRepo = mock(ClearanceRequestRepository.class);
        DepartmentRepository deptRepo = mock(DepartmentRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        DepartmentOfficerRepository officerRepo = mock(DepartmentOfficerRepository.class);
        LentMaterialRepository materialRepo = mock(LentMaterialRepository.class);
        NotificationRepository notifRepo = mock(NotificationRepository.class);
        ActivityLogRepository activityRepo = mock(ActivityLogRepository.class);

        ClearanceService service = new ClearanceService(clearanceRepo, deptRepo, studentRepo, officerRepo, materialRepo, notifRepo, activityRepo, mock(ClearanceSettingsRepository.class));

        Student stu = new Student();
        stu.setStudentId("DBU190001");
        stu.setFullName("Selamawit Tadesse");
        stu.setCollegeId(5L);
        stu.setFaculty("College of Computing");
        stu.setDepartmentId(501L);
        stu.setDepartment("Software Engineering");
        stu.setProgram("B.Sc. Software Engineering");

        DepartmentOfficer seOfficer = new DepartmentOfficer();
        seOfficer.setId(201L);
        seOfficer.setFullName("Eng. Abebe Alemu");
        seOfficer.setCollegeId(5L);
        seOfficer.setAcademicDepartmentId(501L);
        seOfficer.setStatus("Active");

        when(deptRepo.findByActiveTrueAndRequiredTrue()).thenReturn(List.of());
        when(studentRepo.findByStudentIdIgnoreCase("DBU190001")).thenReturn(Optional.of(stu));
        when(officerRepo.findFirstByAcademicDepartmentIdAndStatusIgnoreCase(501L, "Active")).thenReturn(Optional.of(seOfficer));
        when(clearanceRepo.save(any(ClearanceRequest.class))).thenAnswer(inv -> inv.getArgument(0));

        ClearanceRequest payload = new ClearanceRequest();
        payload.setStudentId("DBU190001");
        payload.setReason("Graduation Clearance");
        ClearanceRequest saved = service.submitRequest(payload);

        assertEquals(501L, saved.getDepartmentId());
        assertEquals(201L, saved.getAssignedOfficerId());
        assertEquals("Eng. Abebe Alemu", saved.getAssignedOfficerName());
        assertEquals(1, saved.getDepartmentReviews().size());
    }

    @Test
    void fullDepartmentBasedClearanceWorkflowTest() {
        ClearanceRequestRepository clearanceRepo = mock(ClearanceRequestRepository.class);
        DepartmentRepository deptRepo = mock(DepartmentRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        DepartmentOfficerRepository officerRepo = mock(DepartmentOfficerRepository.class);
        LentMaterialRepository materialRepo = mock(LentMaterialRepository.class);
        NotificationRepository notifRepo = mock(NotificationRepository.class);
        ActivityLogRepository activityRepo = mock(ActivityLogRepository.class);

        ClearanceService service = new ClearanceService(clearanceRepo, deptRepo, studentRepo, officerRepo, materialRepo, notifRepo, activityRepo, mock(ClearanceSettingsRepository.class));

        Department lib = new Department();
        lib.setId(1L);
        lib.setCode("LIB");
        lib.setName("DBU Main Library");
        lib.setHeadName("Tigist Bekele");

        Department fin = new Department();
        fin.setId(2L);
        fin.setCode("FIN");
        fin.setName("Finance & Student Billing");
        fin.setHeadName("Dawit Mekonnen");

        Student abebe = new Student();
        abebe.setStudentId("DBU190010");
        abebe.setFullName("Abebe Kebede");
        abebe.setCollegeId(5L);
        abebe.setFaculty("College of Computing");
        abebe.setDepartmentId(501L);
        abebe.setDepartment("Software Engineering");

        Student hana = new Student();
        hana.setStudentId("DBU190011");
        hana.setFullName("Hana Girma");
        hana.setCollegeId(5L);
        hana.setFaculty("College of Computing");
        hana.setDepartmentId(502L);
        hana.setDepartment("Computer Science");

        DepartmentOfficer seOfficer = new DepartmentOfficer();
        seOfficer.setId(301L);
        seOfficer.setStaffId("DBU2501010");
        seOfficer.setFullName("SE Officer");
        seOfficer.setCollegeId(5L);
        seOfficer.setAcademicDepartmentId(501L);
        seOfficer.setStatus("Active");

        DepartmentOfficer csOfficer = new DepartmentOfficer();
        csOfficer.setId(302L);
        csOfficer.setStaffId("DBU2501011");
        csOfficer.setFullName("CS Officer");
        csOfficer.setCollegeId(5L);
        csOfficer.setAcademicDepartmentId(502L);
        csOfficer.setStatus("Active");

        when(deptRepo.findByActiveTrueAndRequiredTrue()).thenReturn(List.of(lib, fin));
        when(studentRepo.findByStudentIdIgnoreCase("DBU190010")).thenReturn(Optional.of(abebe));
        when(studentRepo.findByStudentIdIgnoreCase("DBU190011")).thenReturn(Optional.of(hana));
        when(officerRepo.findFirstByAcademicDepartmentIdAndStatusIgnoreCase(501L, "Active")).thenReturn(Optional.of(seOfficer));
        when(officerRepo.findFirstByAcademicDepartmentIdAndStatusIgnoreCase(502L, "Active")).thenReturn(Optional.of(csOfficer));
        when(clearanceRepo.save(any(ClearanceRequest.class))).thenAnswer(inv -> inv.getArgument(0));
        when(materialRepo.findByDepartmentIdAndStudentIdIgnoreCase(anyLong(), anyString())).thenReturn(List.of());

        ClearanceRequest abebePayload = new ClearanceRequest();
        abebePayload.setStudentId("DBU190010");
        abebePayload.setReason("Graduation Clearance");
        ClearanceRequest abebeReq = service.submitRequest(abebePayload);
        abebeReq.setId(10L);

        ClearanceRequest hanaPayload = new ClearanceRequest();
        hanaPayload.setStudentId("DBU190011");
        hanaPayload.setReason("Graduation Clearance");
        ClearanceRequest hanaReq = service.submitRequest(hanaPayload);
        hanaReq.setId(11L);

        assertEquals(301L, abebeReq.getAssignedOfficerId());
        assertEquals(302L, hanaReq.getAssignedOfficerId());
        assertEquals(3, abebeReq.getDepartmentReviews().size());
        assertEquals(3, hanaReq.getDepartmentReviews().size());

        when(clearanceRepo.findById(10L)).thenReturn(Optional.of(abebeReq));

        // Reject Finance first -> overallStatus must become Rejected, no certificate
        service.reviewDepartment(10L, 2L, "Rejected", "Lab fee pending", "Dawit Mekonnen");
        assertEquals("Rejected", abebeReq.getOverallStatus());
        assertNull(abebeReq.getCertificateNo());

        // Approve SE & Library -> still Rejected while Finance is Rejected
        service.reviewDepartment(10L, 501L, "Approved", "Cleared", "SE Officer");
        service.reviewDepartment(10L, 1L, "Approved", "Cleared", "Tigist Bekele");
        assertEquals("Rejected", abebeReq.getOverallStatus());

        // Student resubmits & Finance approves -> Fully Cleared with completedAt & certificate
        service.resubmitStep(10L, 2L, "Paid receipt #441");
        assertEquals("Pending", abebeReq.getOverallStatus());
        service.reviewDepartment(10L, 2L, "Approved", "Receipt verified", "Dawit Mekonnen");
        assertEquals("Fully Cleared", abebeReq.getOverallStatus());
        assertNotNull(abebeReq.getCompletedAt());
        assertNotNull(abebeReq.getCertificateNo());
    }

    @Test
    void submitShouldFailWhenClearanceWindowIsClosed() {
        ClearanceRequestRepository clearanceRepo = mock(ClearanceRequestRepository.class);
        DepartmentRepository deptRepo = mock(DepartmentRepository.class);
        StudentRepository studentRepo = mock(StudentRepository.class);
        DepartmentOfficerRepository officerRepo = mock(DepartmentOfficerRepository.class);
        LentMaterialRepository materialRepo = mock(LentMaterialRepository.class);
        NotificationRepository notifRepo = mock(NotificationRepository.class);
        ActivityLogRepository activityRepo = mock(ActivityLogRepository.class);
        ClearanceSettingsRepository settingsRepo = mock(ClearanceSettingsRepository.class);

        ClearanceSettings closedSettings = new ClearanceSettings();
        closedSettings.setOpen(false);
        closedSettings.setOpenAt("2026-01-01T08:00");
        closedSettings.setCloseAt("2026-12-31T17:00");
        when(settingsRepo.findAll()).thenReturn(List.of(closedSettings));

        ClearanceService service = new ClearanceService(clearanceRepo, deptRepo, studentRepo, officerRepo, materialRepo, notifRepo, activityRepo, settingsRepo);

        ClearanceRequest payload = new ClearanceRequest();
        payload.setStudentId("DBU190001");
        payload.setReason("Graduation Clearance");

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.submitRequest(payload));
        assertEquals(403, ex.getStatusCode().value());
    }
}
