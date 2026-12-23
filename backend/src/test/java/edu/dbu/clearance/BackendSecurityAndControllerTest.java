package edu.dbu.clearance;

import edu.dbu.clearance.config.JwtAuthFilter;
import edu.dbu.clearance.config.JwtService;
import edu.dbu.clearance.config.SecurityConfig;
import edu.dbu.clearance.controller.PublicController;
import edu.dbu.clearance.controller.ReportController;
import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.ClearanceRequest;
import edu.dbu.clearance.entity.Department;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.ClearanceRequestRepository;
import edu.dbu.clearance.repository.DepartmentRepository;
import edu.dbu.clearance.repository.StudentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {PublicController.class, ReportController.class})
@Import({SecurityConfig.class, JwtService.class, JwtAuthFilter.class})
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
}
