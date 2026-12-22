package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ClearanceRequest;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.ClearanceRequestRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.ClearanceService;
import io.jsonwebtoken.Claims;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/clearances")
public class ClearanceController {

    private final ClearanceRequestRepository clearanceRepo;
    private final UserAccountRepository userRepo;
    private final ClearanceService clearanceService;

    public ClearanceController(ClearanceRequestRepository clearanceRepo, UserAccountRepository userRepo, ClearanceService clearanceService) {
        this.clearanceRepo = clearanceRepo;
        this.userRepo = userRepo;
        this.clearanceService = clearanceService;
    }

    @GetMapping
    public List<ClearanceRequest> getAll(Authentication auth) {
        if (isOfficer(auth)) {
            UserAccount officer = getAuthenticatedOfficer(auth);
            if (officer.getAcademicDepartmentId() != null) {
                return clearanceRepo.findByDepartmentId(officer.getAcademicDepartmentId());
            }
            Long unitId = officer.getDepartmentId();
            return clearanceRepo.findAll().stream()
                    .filter(r -> r.getDepartmentReviews().stream().anyMatch(d -> d.getDepartmentId().equals(unitId)))
                    .toList();
        }
        return clearanceRepo.findAll();
    }

    @GetMapping("/{id}")
    public ClearanceRequest getById(@PathVariable Long id, Authentication auth) {
        ClearanceRequest req = clearanceRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Clearance request not found"));
        enforceOfficerDepartmentAccess(req, auth);
        if (isStudent(auth) && !req.getStudentId().equalsIgnoreCase(getIdentifier(auth))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own clearance record.");
        }
        return req;
    }

    @GetMapping("/student/{studentIdOrRef}")
    public ClearanceRequest getByStudentOrRef(@PathVariable String studentIdOrRef, Authentication auth) {
        String normalized = studentIdOrRef.trim().replace("/", "-");
        ClearanceRequest req = clearanceRepo.findFirstByStudentIdIgnoreCaseOrderByIdDesc(normalized)
                .or(() -> clearanceRepo.findByReferenceNoIgnoreCase(normalized))
                .orElse(null);

        if (req != null) {
            enforceOfficerDepartmentAccess(req, auth);
            if (isStudent(auth) && !req.getStudentId().equalsIgnoreCase(getIdentifier(auth))) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own clearance record.");
            }
        }
        return req;
    }

    @GetMapping("/verify/{certificateNo}")
    public ClearanceRequest verifyCertificate(@PathVariable String certificateNo) {
        return clearanceRepo.findByCertificateNoIgnoreCase(certificateNo.trim())
                .or(() -> clearanceRepo.findByReferenceNoIgnoreCase(certificateNo.trim()))
                .filter(c -> "Fully Cleared".equalsIgnoreCase(c.getOverallStatus()))
                .orElse(null);
    }

    @PostMapping
    public ClearanceRequest submit(@RequestBody ClearanceRequest payload, Authentication auth) {
        if (isStudent(auth)) {
            payload.setStudentId(getIdentifier(auth));
        }
        return clearanceService.submitRequest(payload);
    }

    @PatchMapping("/{id}/review")
    public ClearanceRequest review(@PathVariable Long id, @RequestBody Map<String, Object> body, Authentication auth) {
        ClearanceRequest req = clearanceRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Clearance request not found"));
        Long departmentId = Long.valueOf(String.valueOf(body.get("departmentId")));
        String status = String.valueOf(body.get("status"));
        String comment = String.valueOf(body.getOrDefault("comment", ""));
        String officerName = String.valueOf(body.getOrDefault("officerName", ""));

        if ("Rejected".equalsIgnoreCase(status) && comment.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required.");
        }

        if (isOfficer(auth)) {
            UserAccount officer = getAuthenticatedOfficer(auth);
            enforceOfficerDepartmentAccess(req, auth);
            Long expectedStepDeptId = officer.getAcademicDepartmentId() != null ? officer.getAcademicDepartmentId() : officer.getDepartmentId();
            if (!departmentId.equals(expectedStepDeptId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: you can only review steps for your assigned department.");
            }
            officerName = officer.getFullName();
        }
        return clearanceService.reviewDepartment(id, departmentId, status, comment, officerName);
    }

    @PatchMapping("/{id}/resubmit")
    public ClearanceRequest resubmit(@PathVariable Long id, @RequestBody Map<String, Object> body, Authentication auth) {
        if (isStudent(auth)) {
            ClearanceRequest req = clearanceRepo.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Clearance request not found"));
            if (!req.getStudentId().equalsIgnoreCase(getIdentifier(auth))) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only resubmit your own clearance.");
            }
        }
        Long departmentId = Long.valueOf(String.valueOf(body.get("departmentId")));
        String studentNote = String.valueOf(body.getOrDefault("studentNote", ""));
        return clearanceService.resubmitStep(id, departmentId, studentNote);
    }

    private boolean isStudent(Authentication auth) {
        return auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_STUDENT".equals(a.getAuthority()));
    }

    private boolean isOfficer(Authentication auth) {
        return auth != null && auth.getAuthorities().stream().anyMatch(a -> "ROLE_DEPARTMENT_OFFICER".equals(a.getAuthority()));
    }

    private UserAccount getAuthenticatedOfficer(Authentication auth) {
        String principal = auth.getName();
        UserAccount officer = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(principal, principal, principal)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer account not found"));
        if (!"Active".equalsIgnoreCase(officer.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer account is inactive.");
        }
        return officer;
    }

    private void enforceOfficerDepartmentAccess(ClearanceRequest req, Authentication auth) {
        if (!isOfficer(auth)) return;
        UserAccount officer = getAuthenticatedOfficer(auth);
        if (officer.getAcademicDepartmentId() != null) {
            if (req.getDepartmentId() == null || !req.getDepartmentId().equals(officer.getAcademicDepartmentId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: this clearance request belongs to another department.");
            }
        } else {
            Long unitId = officer.getDepartmentId();
            boolean hasStep = req.getDepartmentReviews().stream().anyMatch(d -> d.getDepartmentId().equals(unitId));
            if (!hasStep) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: clearance request is not assigned to your unit.");
            }
        }
    }

    private String getIdentifier(Authentication auth) {
        if (auth != null && auth.getDetails() instanceof Claims claims) {
            return String.valueOf(claims.get("identifier"));
        }
        return "";
    }
}
