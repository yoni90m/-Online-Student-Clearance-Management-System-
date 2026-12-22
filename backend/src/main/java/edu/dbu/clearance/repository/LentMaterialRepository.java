package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.LentMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LentMaterialRepository extends JpaRepository<LentMaterial, Long> {
    List<LentMaterial> findByDepartmentIdOrderByIdDesc(Long departmentId);
    List<LentMaterial> findByDepartmentIdAndStudentIdIgnoreCase(Long departmentId, String studentId);
}
