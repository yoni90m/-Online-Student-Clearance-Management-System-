package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.Notification;
import edu.dbu.clearance.repository.NotificationRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationRepository notifRepo;

    public NotificationController(NotificationRepository notifRepo) {
        this.notifRepo = notifRepo;
    }

    @GetMapping
    public List<Notification> list(@RequestParam(required = false) String studentId) {
        return studentId != null && !studentId.isBlank()
                ? notifRepo.findByStudentIdIgnoreCaseOrderByIdDesc(studentId)
                : notifRepo.findAll();
    }

    @PatchMapping("/{id}/read")
    public boolean markRead(@PathVariable Long id) {
        notifRepo.findById(id).ifPresent(n -> {
            n.setRead(true);
            notifRepo.save(n);
        });
        return true;
    }

    @PatchMapping("/read-all")
    public boolean markAllRead(@RequestParam(required = false) String studentId) {
        List<Notification> items = (studentId != null && !studentId.isBlank())
                ? notifRepo.findByStudentIdIgnoreCaseOrderByIdDesc(studentId)
                : notifRepo.findAll();
        items.forEach(n -> n.setRead(true));
        notifRepo.saveAll(items);
        return true;
    }
}
