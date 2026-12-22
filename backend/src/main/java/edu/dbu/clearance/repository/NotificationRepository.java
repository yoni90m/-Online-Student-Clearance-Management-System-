package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByStudentIdIgnoreCaseOrderByIdDesc(String studentId);
}
