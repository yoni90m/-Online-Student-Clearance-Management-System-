package edu.dbu.clearance;

import edu.dbu.clearance.config.JwtAuthFilter;
import edu.dbu.clearance.config.JwtService;
import edu.dbu.clearance.config.SecurityConfig;
import edu.dbu.clearance.controller.ClearanceController;
import edu.dbu.clearance.controller.PublicController;
import edu.dbu.clearance.controller.ReportController;
import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.ClearanceRequest;
import edu.dbu.clearance.entity.Department;
import edu.dbu.clearance.entity.DepartmentReview;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.ClearanceRequestRepository;
import edu.dbu.clearance.repository.ClearanceSettingsRepository;
import edu.dbu.clearance.repository.DepartmentOfficerRepository;
import edu.dbu.clearance.repository.DepartmentRepository;
import edu.dbu.clearance.repository.LentMaterialRepository;
import edu.dbu.clearance.repository.NotificationRepository;
import edu.dbu.clearance.repository.StudentRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.ClearanceService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.MediaType;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {PublicController.class, ReportController.class, ClearanceController.class})
@Import({SecurityConfig.class, JwtService.class, JwtAuthFilter.class, ClearanceService.class})
class BackendSecurityAndControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private StudentRepository studentRepo;

    @MockitoBean
    private DepartmentRepository deptRepo;

    @MockitoBean
    private ClearanceRequestRepository clearanceRepo;

    @MockitoBean
    private ActivityLogRepository activityRepo;

    @MockitoBean
    private UserAccountRepository userRepo;

    @MockitoBean
    private DepartmentOfficerRepository officerRepo;

    @MockitoBean
    private LentMaterialRepository materialRepo;

    @MockitoBean
    private NotificationRepository notifRepo;

    @MockitoBean
    private ClearanceSettingsRepository settingsRepo;

    @Test
    void publicStatsEndpointShouldBeAccessibleWithoutAuth() throws Exception {
        ClearanceRequest cleared = new ClearanceRequest();
        cleared.setOverallStatus("Fully Cleared");

        when(studentRepo.count()).thenReturn(5L);
        when(deptRepo.findByActiveTrueAndRequiredTrue()).thenReturn(List.of(new Department()));
        when(clearanceRepo.findAll()).thenReturn(List.of(cleared));

        mockMvc.perform(get("/api/v1/public/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.students").value(5))
                .andExpect(jsonPath("$.departments").value(1))
                .andExpect(jsonPath("$.requests").value(1))
                .andExpect(jsonPath("$.cleared").value(1));
    }

    @Test
    void adminReportsEndpointShouldRejectUnauthenticatedWith401() throws Exception {
        mockMvc.perform(get("/api/v1/reports/activities"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void adminReportsEndpointShouldRejectStudentRoleWith403() throws Exception {
        String studentToken = jwtService.generateToken(
                "selamawit.tadesse@student.dbu.edu.et",
                Map.of("role", "STUDENT", "identifier", "DBU1501580")
        );

        mockMvc.perform(get("/api/v1/reports/activities")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void adminReportsEndpointShouldAllowAdminRole() throws Exception {
        String adminToken = jwtService.generateToken(
                "admin@dbu.edu.et",
                Map.of("role", "ADMIN", "identifier", "DBU3501001")
        );
        ActivityLog log = new ActivityLog();
        log.setActor("admin@dbu.edu.et");
        log.setAction("Reviewed clearance settings");
        log.setStatus("Success");

        when(activityRepo.findAllByOrderByIdDesc()).thenReturn(List.of(log));

        mockMvc.perform(get("/api/v1/reports/activities")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].actor").value("admin@dbu.edu.et"));
    }

    @Test
    void certificateEndpointShouldBlockDownloadUntilAllDepartmentsApproved() throws Exception {
        String studentToken = jwtService.generateToken(
                "selamawit.tadesse@student.dbu.edu.et",
                Map.of("role", "STUDENT", "identifier", "DBU1501580")
        );

        DepartmentReview approvedStep = new DepartmentReview();
        approvedStep.setDepartmentId(1L);
        approvedStep.setDepartmentName("Central Library");
        approvedStep.setStatus("Approved");

        DepartmentReview pendingStep = new DepartmentReview();
        pendingStep.setDepartmentId(2L);
        pendingStep.setDepartmentName("Laboratory");
        pendingStep.setStatus("Pending");

        ClearanceRequest partial = new ClearanceRequest();
        partial.setId(501L);
        partial.setStudentId("DBU1501580");
        partial.setOverallStatus("In Progress");
        partial.setDepartmentReviews(List.of(approvedStep, pendingStep));

        when(clearanceRepo.findById(501L)).thenReturn(Optional.of(partial));

        mockMvc.perform(get("/api/v1/clearances/501/certificate")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict());
    }

    @Test
    void certificateEndpointShouldAllowStudentWhenFullyClearedAndAllApproved() throws Exception {
        String studentToken = jwtService.generateToken(
                "abebe.kebede@student.dbu.edu.et",
                Map.of("role", "STUDENT", "identifier", "DBU1501581")
        );

        DepartmentReview lib = new DepartmentReview();
        lib.setDepartmentId(1L);
        lib.setDepartmentName("Central Library");
        lib.setStatus("Approved");

        DepartmentReview lab = new DepartmentReview();
        lab.setDepartmentId(2L);
        lab.setDepartmentName("Laboratory");
        lab.setStatus("Approved");

        ClearanceRequest cleared = new ClearanceRequest();
        cleared.setId(502L);
        cleared.setStudentId("DBU1501581");
        cleared.setOverallStatus("Fully Cleared");
        cleared.setCertificateNo("DBU-CERT-2026-502");
        cleared.setDepartmentReviews(List.of(lib, lab));

        when(clearanceRepo.findById(502L)).thenReturn(Optional.of(cleared));

        mockMvc.perform(get("/api/v1/clearances/502/certificate")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.certificateNo").value("DBU-CERT-2026-502"));
    }

    @Test
    void invalidDepartmentIdInReviewShouldReturn400JsonInsteadOf500() throws Exception {
        String adminToken = jwtService.generateToken(
                "admin@dbu.edu.et",
                Map.of("role", "ADMIN", "identifier", "DBU3501001")
        );
        ClearanceRequest existing = new ClearanceRequest();
        existing.setId(503L);
        existing.setStudentId("DBU1501580");
        when(clearanceRepo.findById(503L)).thenReturn(Optional.of(existing));

        mockMvc.perform(patch("/api/v1/clearances/503/review")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"departmentId\":\"not-a-number\",\"status\":\"Approved\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void verifyCertificateShouldReturn204WhenNotFoundOrUncleared() throws Exception {
        when(clearanceRepo.findByCertificateNoIgnoreCase("MISSING-CERT")).thenReturn(Optional.empty());
        when(clearanceRepo.findByReferenceNoIgnoreCase("MISSING-CERT")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/v1/clearances/verify/MISSING-CERT"))
                .andExpect(status().isNoContent());
    }
}
