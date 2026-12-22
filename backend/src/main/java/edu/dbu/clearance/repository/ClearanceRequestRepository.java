package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.ClearanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClearanceRequestRepository extends JpaRepository<ClearanceRequest, Long> {
    Optional<ClearanceRequest> findFirstByStudentIdIgnoreCaseOrderByIdDesc(String studentId);
    Optional<ClearanceRequest> findByReferenceNoIgnoreCase(String referenceNo);
    Optional<ClearanceRequest> findByCertificateNoIgnoreCase(String certificateNo);
    List<ClearanceRequest> findByDepartmentId(Long departmentId);
}
