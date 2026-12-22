package edu.dbu.clearance.repository;

import edu.dbu.clearance.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByEmailIgnoreCaseOrIdentifierIgnoreCase(String email, String identifier);
    Optional<UserAccount> findByEmailIgnoreCaseOrIdentifierIgnoreCaseOrUsernameIgnoreCase(String email, String identifier, String username);
    Optional<UserAccount> findByEmailIgnoreCase(String email);
}
