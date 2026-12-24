package edu.dbu.clearance.service;

import edu.dbu.clearance.entity.*;
import edu.dbu.clearance.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class ClearanceService {

    private static final DateTimeFormatter TS_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final ClearanceRequestRepository clearanceRepo;
    private final DepartmentRepository deptRepo;
    private final StudentRepository studentRepo;
    private final DepartmentOfficerRepository officerRepo;
    private final LentMaterialRepository materialRepo;
    private final NotificationRepository notifRepo;
    private final ActivityLogRepository activityRepo;
    private final ClearanceSettingsRepository settingsRepo;

    public ClearanceService(
            ClearanceRequestRepository clearanceRepo,
            DepartmentRepository deptRepo,
            StudentRepository studentRepo,
            DepartmentOfficerRepository officerRepo,
            LentMaterialRepository materialRepo,
            NotificationRepository notifRepo,
            ActivityLogRepository activityRepo,
            ClearanceSettingsRepository settingsRepo) {
        this.clearanceRepo = clearanceRepo;
        this.deptRepo = deptRepo;
        this.studentRepo = studentRepo;
        this.officerRepo = officerRepo;
        this.materialRepo = materialRepo;
        this.notifRepo = notifRepo;
        this.activityRepo = activityRepo;
        this.settingsRepo = settingsRepo;
    }

    @Transactional
    public ClearanceRequest submitRequest(ClearanceRequest payload) {
        ClearanceSettings settings = settingsRepo.findAll().stream().findFirst().orElse(null);
        if (settings != null) {
            if (!settings.isOpen()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Clearance submission is currently closed by the Administrator.");
            }
            LocalDateTime currentTime = LocalDateTime.now();
            if (settings.getOpenAt() != null && !settings.getOpenAt().isBlank()) {
                try {
                    LocalDateTime openTime = LocalDateTime.parse(settings.getOpenAt().trim().replace(" ", "T"));
                    if (currentTime.isBefore(openTime)) {
                        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Clearance submission opens on " + settings.getOpenAt().replace("T", " "));
                    }
                } catch (DateTimeParseException ignored) {
                    // Skip malformed schedule timestamp rather than failing submission with 500
                }
            }
            if (settings.getCloseAt() != null && !settings.getCloseAt().isBlank()) {
                try {
                    LocalDateTime closeTime = LocalDateTime.parse(settings.getCloseAt().trim().replace(" ", "T"));
                    if (currentTime.isAfter(closeTime)) {
                        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Clearance submission deadline passed on " + settings.getCloseAt().replace("T", " "));
                    }
                } catch (DateTimeParseException ignored) {
                    // Skip malformed schedule timestamp rather than failing submission with 500
                }
            }
        }
        String normalizedStudentId = ValidationHelper.normalizeAndValidateDbuId(payload.getStudentId(), "Student ID");
        String validReason = ValidationHelper.validateLettersOnlyText(payload.getReason(), "Clearance Purpose", 2, 120);
        String now = LocalDateTime.now().format(TS_FMT);
        List<Department> activeDepts = deptRepo.findByActiveTrueAndRequiredTrue();

        Student stu = studentRepo.findByStudentIdIgnoreCase(normalizedStudentId).orElse(null);

        String resolvedName = (stu != null && stu.getFullName() != null && !stu.getFullName().isBlank())
                ? stu.getFullName()
                : payload.getStudentName();
        String validStudentName = ValidationHelper.validatePersonName(resolvedName, "Student Name", false);

        ClearanceRequest req = new ClearanceRequest();
        req.setReferenceNo("CLR-2026-" + (System.currentTimeMillis() % 100000));
        req.setStudentId(stu != null ? stu.getStudentId() : normalizedStudentId);
        req.setStudentName(validStudentName);
        req.setProgram(stu != null ? stu.getProgram() : payload.getProgram());
        req.setFaculty(stu != null && stu.getFaculty() != null ? stu.getFaculty() : payload.getFaculty());
        req.setCollegeId(stu != null ? stu.getCollegeId() : payload.getCollegeId());
        req.setDepartmentId(stu != null ? stu.getDepartmentId() : payload.getDepartmentId());
        req.setDepartmentName(stu != null && stu.getDepartment() != null ? stu.getDepartment() : payload.getDepartmentName());
        req.setReason(validReason);
        req.setAcademicSession(payload.getAcademicSession());
        req.setSubmittedAt(now);
        req.setNotes(payload.getNotes());
        req.setOverallStatus("Pending");

        // Automatic routing to active Department Officer assigned to student's exact academic department
        DepartmentOfficer assignedOfficer = null;
        if (req.getDepartmentId() != null) {
            assignedOfficer = officerRepo.findFirstByAcademicDepartmentIdAndStatusIgnoreCase(req.getDepartmentId(), "Active").orElse(null);
        } else if (req.getDepartmentName() != null && !req.getDepartmentName().isBlank()) {
            assignedOfficer = officerRepo.findFirstByAcademicDepartmentNameIgnoreCaseAndStatusIgnoreCase(req.getDepartmentName(), "Active").orElse(null);
        }

        if (assignedOfficer != null) {
            if (req.getCollegeId() != null && assignedOfficer.getCollegeId() != null && !req.getCollegeId().equals(assignedOfficer.getCollegeId())) {
                assignedOfficer = null;
            }
        }

        List<DepartmentReview> reviews = activeDepts.stream().map(d -> {
            DepartmentReview r = new DepartmentReview();
            r.setClearanceRequest(req);
            r.setDepartmentId(d.getId());
            r.setDepartmentName(d.getName());
            r.setStatus("Pending");
            r.setOfficerName(d.getHeadName());
            r.setComment("Waiting for department review.");
            return r;
        }).collect(Collectors.toList());

        if (assignedOfficer != null && req.getDepartmentId() != null) {
            req.setAssignedOfficerId(assignedOfficer.getId());
            req.setAssignedOfficerName(assignedOfficer.getFullName());
            DepartmentReview deptStep = new DepartmentReview();
            deptStep.setClearanceRequest(req);
            deptStep.setDepartmentId(req.getDepartmentId());
            deptStep.setDepartmentName((req.getDepartmentName() != null ? req.getDepartmentName() : "Academic") + " Department");
            deptStep.setStatus("Pending");
            deptStep.setOfficerName(assignedOfficer.getFullName());
            deptStep.setComment("Automatically routed to " + assignedOfficer.getFullName() + ".");
            reviews.add(0, deptStep);
            pushNotification(
                    assignedOfficer.getStaffId(),
                    "New Department Clearance Assigned",
                    req.getStudentName() + " (" + req.getStudentId() + ") submitted " + req.getReason() + " (" + req.getReferenceNo() + ").",
                    "Pending",
                    now
            );
        } else if (req.getDepartmentName() != null && !req.getDepartmentName().isBlank()) {
            logActivity(
                    "Clearance Routing Alert",
                    "No active Department Officer assigned to " + req.getDepartmentName() + " (" + req.getFaculty() + ") for request " + req.getReferenceNo(),
                    "Rejected",
                    now
            );
            pushNotification(
                    "ADMIN",
                    "Unassigned Department Alert",
                    "No active officer assigned to " + req.getDepartmentName() + " (" + req.getFaculty() + "). Please assign an officer.",
                    "Rejected",
                    now
            );
        }

        req.setDepartmentReviews(reviews);
        ClearanceRequest saved = clearanceRepo.save(req);

        logActivity(req.getStudentName() + " (Student)", "Submitted " + payload.getReason() + " request " + saved.getReferenceNo(), "Pending", now);
        pushNotification(req.getStudentId(), "Clearance Request Submitted", "Routed to DBU clearance departments.", "Pending", now);
        return saved;
    }

    @Transactional
    public ClearanceRequest reviewDepartment(Long requestId, Long departmentId, String status, String comment, String officerName) {
        ClearanceRequest req = clearanceRepo.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Clearance request not found"));

        DepartmentReview review = req.getDepartmentReviews().stream()
                .filter(d -> Objects.equals(d.getDepartmentId(), departmentId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department step not found"));

        // Validate student has no unresolved borrowed property, fines, or unpaid fees before approving
        if ("Approved".equalsIgnoreCase(status)) {
            List<LentMaterial> unreturned = materialRepo.findByDepartmentIdAndStudentIdIgnoreCase(departmentId, req.getStudentId())
                    .stream()
                    .filter(m -> {
                        String st = m.getStatus() == null ? "" : m.getStatus().trim();
                        return !"Returned".equalsIgnoreCase(st)
                                && !"Paid".equalsIgnoreCase(st)
                                && !"Settled".equalsIgnoreCase(st)
                                && !"Cleared".equalsIgnoreCase(st);
                    })
                    .toList();
            if (!unreturned.isEmpty()) {
                String items = unreturned.stream().map(m -> m.getItemName() + " [" + m.getStatus() + "]").collect(Collectors.joining(", "));
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot approve clearance: student has unresolved obligation (" + items + ")");
            }
        }

        String now = LocalDateTime.now().format(TS_FMT);
        review.setStatus(status);
        review.setComment(comment);
        if (officerName != null && !officerName.isBlank()) review.setOfficerName(officerName);
        review.setReviewedAt(now);

        req.setOverallStatus(computeOverall(req.getDepartmentReviews()));
        if ("Fully Cleared".equals(req.getOverallStatus())) {
            req.setCompletedAt(now);
            if (req.getCertificateNo() == null || req.getCertificateNo().isBlank()) {
                req.setCertificateNo("DBU-CERT-2026-" + req.getStudentId().replaceAll("\\D+", ""));
            }
            req.setRegistrarArchived(true); // Table 14: Registrar keeps cleared clearance record
            pushNotification(
                    req.getStudentId(),
                    "Final Clearance Granted",
                    "All required departments approved your clearance (" + req.getReferenceNo() + "). Certificate " + req.getCertificateNo() + " is ready.",
                    "Fully Cleared",
                    now
            );
        }

        ClearanceRequest saved = clearanceRepo.save(req);
        logActivity(review.getOfficerName() + " (" + review.getDepartmentName() + ")", status + " clearance for " + req.getStudentName(), status, now);
        pushNotification(req.getStudentId(), review.getDepartmentName() + " " + status, comment, status, now);
        return saved;
    }

    @Transactional
    public ClearanceRequest resubmitStep(Long requestId, Long departmentId, String studentNote) {
        ClearanceRequest req = clearanceRepo.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Clearance request not found"));
        DepartmentReview review = req.getDepartmentReviews().stream()
                .filter(d -> Objects.equals(d.getDepartmentId(), departmentId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department step not found"));

        String now = LocalDateTime.now().format(TS_FMT);
        review.setStatus("Pending");
        review.setComment(studentNote != null && !studentNote.isBlank() ? "Student resubmitted: " + studentNote : "Student resolved issue.");
        review.setReviewedAt(null);
        req.setOverallStatus(computeOverall(req.getDepartmentReviews()));

        logActivity(req.getStudentName() + " (Student)", "Resubmitted " + review.getDepartmentName() + " step", "Pending", now);
        return clearanceRepo.save(req);
    }

    private String computeOverall(List<DepartmentReview> reviews) {
        if (reviews.isEmpty()) return "Pending";
        if (reviews.stream().allMatch(r -> "Approved".equalsIgnoreCase(r.getStatus()))) return "Fully Cleared";
        if (reviews.stream().anyMatch(r -> "Rejected".equalsIgnoreCase(r.getStatus()))) return "Rejected";
        return "Pending";
    }

    private void logActivity(String actor, String action, String status, String time) {
        ActivityLog log = new ActivityLog();
        log.setActor(actor); log.setAction(action); log.setStatus(status); log.setTime(time);
        activityRepo.save(log);
    }

    private void pushNotification(String studentId, String title, String message, String type, String time) {
        Notification n = new Notification();
        n.setStudentId(studentId); n.setTitle(title); n.setMessage(message); n.setType(type); n.setCreatedAt(time);
        notifRepo.save(n);
    }
}
