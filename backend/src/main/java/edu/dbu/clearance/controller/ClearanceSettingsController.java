package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.ClearanceSettings;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.ClearanceSettingsRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/v1/settings/clearance")
public class ClearanceSettingsController {

    private final ClearanceSettingsRepository settingsRepo;
    private final ActivityLogRepository activityRepo;

    public ClearanceSettingsController(ClearanceSettingsRepository settingsRepo, ActivityLogRepository activityRepo) {
        this.settingsRepo = settingsRepo;
        this.activityRepo = activityRepo;
    }

    @GetMapping
    public ClearanceSettings getSettings() {
        return settingsRepo.findAll().stream().findFirst().orElseGet(() -> {
            ClearanceSettings def = new ClearanceSettings();
            def.setOpen(true);
            def.setOpenAt("2026-01-01T08:00");
            def.setCloseAt("2027-12-31T17:00");
            def.setAcademicSession("2025/2026");
            def.setNotice("Clearance submission is open for eligible Debre Berhan University students.");
            return settingsRepo.save(def);
        });
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ClearanceSettings updateSettings(@RequestBody ClearanceSettings updates) {
        ClearanceSettings existing = getSettings();
        existing.setOpen(updates.isOpen());
        existing.setOpenAt(updates.getOpenAt());
        existing.setCloseAt(updates.getCloseAt());
        existing.setAcademicSession(updates.getAcademicSession());
        existing.setNotice(updates.getNotice());
        String now = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
        existing.setUpdatedAt(now);
        ClearanceSettings saved = settingsRepo.save(existing);

        ActivityLog log = new ActivityLog();
        log.setActor("DBU Administrator");
        log.setAction("Updated clearance schedule (" + (saved.isOpen() ? "Open" : "Closed") + ": " + saved.getOpenAt() + " to " + saved.getCloseAt() + ")");
        log.setStatus(saved.isOpen() ? "Approved" : "Rejected");
        log.setTime(now);
        activityRepo.save(log);

        return saved;
    }
}
