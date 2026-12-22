package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.DepartmentOfficer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DepartmentOfficerRepository extends JpaRepository<DepartmentOfficer, Long> {
    Optional<DepartmentOfficer> findByEmailIgnoreCaseOrStaffIdIgnoreCase(String email, String staffId);
    Optional<DepartmentOfficer> findFirstByAcademicDepartmentIdAndStatusIgnoreCase(Long academicDepartmentId, String status);
    Optional<DepartmentOfficer> findFirstByAcademicDepartmentNameIgnoreCaseAndStatusIgnoreCase(String academicDepartmentName, String status);
}
