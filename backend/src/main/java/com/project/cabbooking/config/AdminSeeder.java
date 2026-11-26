package com.project.cabbooking.config;

import com.project.cabbooking.entity.UserEntity;
import com.project.cabbooking.entity.UserRole;
import com.project.cabbooking.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;
    private final String fullName;
    private final String phone;

    public AdminSeeder(UserRepository users, PasswordEncoder passwordEncoder,
                       @Value("${app.admin.email}") String email,
                       @Value("${app.admin.password}") String password,
                       @Value("${app.admin.full-name}") String fullName,
                       @Value("${app.admin.phone}") String phone) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.password = password;
        this.fullName = fullName;
        this.phone = phone;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            log.warn("Admin seed skipped. Set ADMIN_EMAIL and ADMIN_PASSWORD to create the admin account.");
            return;
        }
        if (users.existsByRole(UserRole.ADMIN)) {
            log.info("Admin seed skipped because an ADMIN account already exists.");
            return;
        }
        if (users.existsByEmailIgnoreCase(email)) {
            log.error("Admin seed skipped because ADMIN_EMAIL belongs to an existing non-admin account.");
            return;
        }
        if (users.existsByPhone(phone)) {
            log.error("Admin seed skipped because ADMIN_PHONE is already in use.");
            return;
        }
        UserEntity admin = new UserEntity();
        admin.setFullName(fullName);
        admin.setEmail(email.trim().toLowerCase());
        admin.setPhone(phone);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(UserRole.ADMIN);
        users.save(admin);
        log.info("Seeded the configured admin account.");
    }
}
