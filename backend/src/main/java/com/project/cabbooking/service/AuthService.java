package com.project.cabbooking.service;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.entity.*;
import com.project.cabbooking.exception.ApiException;
import com.project.cabbooking.repository.UserRepository;
import com.project.cabbooking.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserProfile register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        String phone = request.phone().trim();
        if (users.existsByEmailIgnoreCase(email)) throw ApiException.conflict("An account with this email already exists");
        if (users.existsByPhone(phone)) throw ApiException.conflict("An account with this phone number already exists");
        UserEntity user = new UserEntity();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.USER);
        users.save(user);
        return toProfile(user);
    }

    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                    request.email().trim().toLowerCase(), request.password()));
        } catch (AuthenticationException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        UserEntity user = users.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return new AuthResponse(jwtService.generateToken(user), toUserSummary(user));
    }

    @Transactional(readOnly = true)
    public UserProfile currentProfile(String email) {
        UserEntity user = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> ApiException.notFound("User account was not found"));
        return toProfile(user);
    }

    private UserProfile toProfile(UserEntity user) {
        return new UserProfile(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(), user.getRole(), user.getCreatedAt());
    }
    private UserSummary toUserSummary(UserEntity user) {
        return new UserSummary(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }
}
