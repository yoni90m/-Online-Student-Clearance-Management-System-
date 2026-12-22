package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.repository.ActivityLogRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ActivityLogRepository activityRepo;

    public ReportController(ActivityLogRepository activityRepo) {
        this.activityRepo = activityRepo;
    }

    @GetMapping("/activities")
    public List<ActivityLog> activities() {
        return activityRepo.findAllByOrderByIdDesc();
    }
}
