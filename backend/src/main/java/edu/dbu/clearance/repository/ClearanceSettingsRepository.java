package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.ClearanceSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClearanceSettingsRepository extends JpaRepository<ClearanceSettings, Long> {
}
