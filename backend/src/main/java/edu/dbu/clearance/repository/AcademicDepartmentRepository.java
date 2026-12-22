package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.AcademicDepartment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AcademicDepartmentRepository extends JpaRepository<AcademicDepartment, Long> {
    @Query("SELECT d FROM AcademicDepartment d WHERE d.college.id = :collegeId ORDER BY d.name ASC")
    List<AcademicDepartment> findByCollegeIdOrderByNameAsc(@Param("collegeId") Long collegeId);

    @Query("SELECT d FROM AcademicDepartment d WHERE d.college.id = :collegeId AND LOWER(d.name) = LOWER(:name)")
    Optional<AcademicDepartment> findByCollegeIdAndNameIgnoreCase(@Param("collegeId") Long collegeId, @Param("name") String name);
}
