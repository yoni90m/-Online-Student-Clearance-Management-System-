package edu.dbu.clearance.controller;

import edu.dbu.clearance.entity.ActivityLog;
import edu.dbu.clearance.entity.LentMaterial;
import edu.dbu.clearance.entity.UserAccount;
import edu.dbu.clearance.repository.ActivityLogRepository;
import edu.dbu.clearance.repository.LentMaterialRepository;
import edu.dbu.clearance.repository.UserAccountRepository;
import edu.dbu.clearance.service.ValidationHelper;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/materials")
public class MaterialController {

    private final LentMaterialRepository materialRepo;
    private final ActivityLogRepository activityRepo;
    private final UserAccountRepository userRepo;

    public MaterialController(LentMaterialRepository materialRepo, ActivityLogRepository activityRepo, UserAccountRepository userRepo) {
        this.materialRepo = materialRepo;
        this.activityRepo = activityRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<LentMaterial> getAll(@RequestParam(required = false) Long departmentId, Authentication auth) {
        Long scopedDeptId = resolveOfficerDeptId(auth, departmentId);
        return scopedDeptId != null
                ? materialRepo.findByDepartmentIdOrderByIdDesc(scopedDeptId)
                : materialRepo.findAll();
    }

    @PostMapping
    public LentMaterial create(@RequestBody LentMaterial material, Authentication auth) {
        Long scopedDeptId = resolveOfficerDeptId(auth, material.getDepartmentId());
        if (scopedDeptId != null) material.setDepartmentId(scopedDeptId);
        validateMaterial(material);
        material.setSyncedToCentral(false);
        return materialRepo.save(material);
    }

    @PutMapping("/{id}")
    public LentMaterial update(@PathVariable Long id, @RequestBody LentMaterial updates, Authentication auth) {
        LentMaterial existing = materialRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Material record not found"));
        enforceOfficerMaterialAccess(auth, existing.getDepartmentId());
        validateMaterial(updates);
        existing.setStudentId(updates.getStudentId());
        existing.setStudentName(updates.getStudentName());
        existing.setItemCode(updates.getItemCode());
        existing.setItemName(updates.getItemName());
        existing.setQuantity(updates.getQuantity());
        existing.setLentDate(updates.getLentDate());
        existing.setStatus(updates.getStatus());
        existing.setNotes(updates.getNotes());
        return materialRepo.save(existing);
    }

    private void validateMaterial(LentMaterial m) {
        m.setStudentId(ValidationHelper.normalizeAndValidateDbuId(m.getStudentId(), "Student ID"));
        m.setStudentName(ValidationHelper.validatePersonName(m.getStudentName(), "Student Name", false));
        m.setItemCode(ValidationHelper.validateCode(m.getItemCode(), "Item Code", 60));
        m.setItemName(ValidationHelper.validateTextName(m.getItemName(), "Item Name", 2, 200));
        if (m.getQuantity() < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1.");
        }
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication auth) {
        LentMaterial existing = materialRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Material record not found"));
        enforceOfficerMaterialAccess(auth, existing.getDepartmentId());
        materialRepo.deleteById(id);
    }

    private Long resolveOfficerDeptId(Authentication auth, Long requestedDeptId) {
        if (auth == null || auth.getAuthorities().stream().noneMatch(a -> "ROLE_DEPARTMENT_OFFICER".equals(a.getAuthority()))) {
            return requestedDeptId;
        }
        UserAccount officer = userRepo.findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(auth.getName(), auth.getName(), auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer account not found"));
        return officer.getAcademicDepartmentId() != null ? officer.getAcademicDepartmentId() : officer.getDepartmentId();
    }

    private void enforceOfficerMaterialAccess(Authentication auth, Long materialDeptId) {
        if (auth == null || auth.getAuthorities().stream().noneMatch(a -> "ROLE_DEPARTMENT_OFFICER".equals(a.getAuthority()))) {
            return;
        }
        Long officerDeptId = resolveOfficerDeptId(auth, null);
        if (officerDeptId == null || !officerDeptId.equals(materialDeptId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: you can only manage obligations for your assigned department.");
        }
    }

    @PostMapping("/upload-central")
    @SuppressWarnings("unchecked")
    public int uploadCentral(@RequestBody Map<String, Object> payload) {
        Long deptId = Long.valueOf(String.valueOf(payload.get("departmentId")));
        List<LentMaterial> pending = materialRepo.findByDepartmentIdOrderByIdDesc(deptId);
        int count = 0;
        for (LentMaterial m : pending) {
            if (!m.isSyncedToCentral()) {
                m.setSyncedToCentral(true);
                materialRepo.save(m);
                count++;
            }
        }
        Object rawItems = payload.get("items");
        if (rawItems instanceof List<?> rows) {
            for (Object obj : rows) {
                if (obj instanceof Map<?, ?> row) {
                    LentMaterial imported = new LentMaterial();
                    imported.setDepartmentId(deptId);
                    imported.setDepartmentName(String.valueOf(row.get("departmentName") != null ? row.get("departmentName") : "Department #" + deptId));
                    imported.setStudentId(String.valueOf(row.get("studentId")));
                    imported.setStudentName(String.valueOf(row.get("studentName") != null ? row.get("studentName") : row.get("studentId")));
                    imported.setItemCode(String.valueOf(row.get("itemCode") != null ? row.get("itemCode") : "CSV-ITEM"));
                    imported.setItemName(String.valueOf(row.get("itemName")));
                    imported.setLentDate(String.valueOf(row.get("lentDate") != null ? row.get("lentDate") : LocalDateTime.now().toLocalDate().toString()));
                    imported.setStatus(String.valueOf(row.get("status") != null ? row.get("status") : "Unreturned"));
                    imported.setNotes(String.valueOf(row.get("notes") != null ? row.get("notes") : "Imported from CSV"));
                    imported.setSyncedToCentral(true);
                    materialRepo.save(imported);
                    count++;
                }
            }
        }
        ActivityLog log = new ActivityLog();
        log.setActor("Department #" + deptId);
        log.setAction("Uploaded " + count + " lent material record(s) to central database");
        log.setStatus("Approved");
        log.setTime(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));
        activityRepo.save(log);
        return count;
    }
}
