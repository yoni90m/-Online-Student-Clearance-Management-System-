package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByActiveTrueAndRequiredTrue();
}
