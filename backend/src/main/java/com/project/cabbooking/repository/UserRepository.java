package com.project.cabbooking.repository;

import com.project.cabbooking.entity.UserEntity;
import com.project.cabbooking.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByRole(UserRole role);
    boolean existsByPhone(String phone);
}
