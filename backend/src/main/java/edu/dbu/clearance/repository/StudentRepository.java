package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByStudentIdIgnoreCase(String studentId);
    Optional<Student> findByEmailIgnoreCase(String email);
}
