package com.agrilive.marketplace.config;

import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import com.agrilive.marketplace.modules.user.UserRole;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.findByEmail("admin@agrilive.com").isEmpty()) {
            User admin = User.builder()
                    .email("admin@agrilive.com")
                    .phone("9999999999")
                    .passwordHash(passwordEncoder.encode("Admin@123"))
                    .fullName("AgriLive Admin")
                    .role(UserRole.ADMIN)
                    .active(true)
                    .verified(true)
                    .build();
            userRepository.save(admin);
            log.info("=== Default admin created: admin@agrilive.com / Admin@123 ===");
        }
    }
}
