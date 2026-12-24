package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ClearanceRequest;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.ClearanceRequestRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.ClearanceService;
import io.jsonwebtoken.Claims;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Objects;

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
                    .filter(r -> r.getDepartmentReviews().stream().anyMatch(d -> Objects.equals(d.getDepartmentId(), unitId)))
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
    public ResponseEntity<ClearanceRequest> getByStudentOrRef(@PathVariable String studentIdOrRef, Authentication auth) {
        String normalized = studentIdOrRef.trim().replace("/", "-");
        ClearanceRequest req = clearanceRepo.findFirstByStudentIdIgnoreCaseOrderByIdDesc(normalized)
                .or(() -> clearanceRepo.findByReferenceNoIgnoreCase(normalized))
                .orElse(null);

        if (req == null) {
            return ResponseEntity.noContent().build();
        }
        enforceOfficerDepartmentAccess(req, auth);
        if (isStudent(auth) && !req.getStudentId().equalsIgnoreCase(getIdentifier(auth))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own clearance record.");
        }
        return ResponseEntity.ok(req);
    }

    @GetMapping("/{id}/certificate")
    public ClearanceRequest getCertificate(@PathVariable Long id, Authentication auth) {
        ClearanceRequest req = clearanceRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Clearance request not found"));
        enforceOfficerDepartmentAccess(req, auth);
        if (isStudent(auth) && !req.getStudentId().equalsIgnoreCase(getIdentifier(auth))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only download your own clearance certificate.");
        }
        if (!isFullyApprovedClearance(req)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Certificate cannot be downloaded until all required departments have approved your clearance.");
        }
        return req;
    }

    @GetMapping("/verify/{certificateNo}")
    public ResponseEntity<ClearanceRequest> verifyCertificate(@PathVariable String certificateNo) {
        return clearanceRepo.findByCertificateNoIgnoreCase(certificateNo.trim())
                .or(() -> clearanceRepo.findByReferenceNoIgnoreCase(certificateNo.trim()))
                .filter(this::isFullyApprovedClearance)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    private boolean isFullyApprovedClearance(ClearanceRequest req) {
        return req != null
                && "Fully Cleared".equalsIgnoreCase(req.getOverallStatus())
                && req.getDepartmentReviews() != null
                && !req.getDepartmentReviews().isEmpty()
                && req.getDepartmentReviews().stream().allMatch(r -> "Approved".equalsIgnoreCase(r.getStatus()));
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
        Long departmentId = parseRequiredLong(body.get("departmentId"), "departmentId");
        Object rawStatus = body.get("status");
        String status = rawStatus == null ? "" : String.valueOf(rawStatus).trim();
        if (!"Approved".equalsIgnoreCase(status) && !"Rejected".equalsIgnoreCase(status) && !"Pending".equalsIgnoreCase(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Review status must be Approved, Rejected, or Pending.");
        }
        String normalizedStatus = "Approved".equalsIgnoreCase(status)
                ? "Approved"
                : ("Rejected".equalsIgnoreCase(status) ? "Rejected" : "Pending");
        Object rawComment = body.get("comment");
        String comment = rawComment == null ? "" : String.valueOf(rawComment);
        Object rawOfficerName = body.get("officerName");
        String officerName = rawOfficerName == null ? "" : String.valueOf(rawOfficerName);

        if ("Rejected".equals(normalizedStatus) && comment.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required.");
        }

        if (isOfficer(auth)) {
            UserAccount officer = getAuthenticatedOfficer(auth);
            enforceOfficerDepartmentAccess(req, auth);
            Long expectedStepDeptId = officer.getAcademicDepartmentId() != null ? officer.getAcademicDepartmentId() : officer.getDepartmentId();
            if (!Objects.equals(departmentId, expectedStepDeptId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: you can only review steps for your assigned department.");
            }
            officerName = officer.getFullName();
        }
        return clearanceService.reviewDepartment(id, departmentId, normalizedStatus, comment, officerName);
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
        Long departmentId = parseRequiredLong(body.get("departmentId"), "departmentId");
        Object rawNote = body.containsKey("studentNote") ? body.get("studentNote") : body.get("note");
        String studentNote = rawNote == null ? "" : String.valueOf(rawNote);
        return clearanceService.resubmitStep(id, departmentId, studentNote);
    }

    private Long parseRequiredLong(Object raw, String field) {
        if (raw == null || String.valueOf(raw).isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, field + " is required.");
        }
        try {
            return Long.valueOf(String.valueOf(raw).trim());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid " + field + ".");
        }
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
            boolean hasStep = req.getDepartmentReviews().stream().anyMatch(d -> Objects.equals(d.getDepartmentId(), unitId));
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
