package com.agrilive.marketplace.modules.auth;

import com.agrilive.marketplace.common.constants.AppConstants;
import com.agrilive.marketplace.common.exception.BadRequestException;
import com.agrilive.marketplace.common.exception.ConflictException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.modules.auth.OtpVerification.OtpPurpose;
import com.agrilive.marketplace.modules.auth.dto.*;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import com.agrilive.marketplace.modules.user.UserRole;
import com.agrilive.marketplace.security.JwtTokenProvider;
import com.agrilive.marketplace.modules.user.UserServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final OtpRepository otpRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    @Value("${app.jwt.access-token-expiry}")
    private long accessTokenExpiry;

    @Value("${app.jwt.refresh-token-expiry}")
    private long refreshTokenExpiry;

    @Value("${app.otp.expiry-minutes}")
    private int otpExpiryMinutes;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request.getRole() == UserRole.ADMIN) {
            throw new BadRequestException("Cannot self-register as ADMIN");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email already registered");
        }
        if (userRepository.existsByPhone(request.getPhone())) {
            throw new ConflictException("Phone number already registered");
        }

        User user = User.builder()
                .email(request.getEmail().toLowerCase())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(request.getRole())
                .state(request.getState())
                .district(request.getDistrict())
                .village(request.getVillage())
                .pincode(request.getPincode())
                .active(true)
                .verified(false)
                .build();

        user = userRepository.save(user);
        sendOtpEmail(user.getEmail(), OtpPurpose.EMAIL_VERIFY);

        return buildAuthResponse(user);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        findUserByEmail(request.getEmail()).getId().toString(),
                        request.getPassword()));

        User user = findUserByEmail(request.getEmail());
        if (!user.isActive()) {
            throw new BadRequestException("Your account has been deactivated. Contact support.");
        }

        return buildAuthResponse(user);
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken rt = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        if (rt.isRevoked() || rt.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Refresh token expired or revoked");
        }

        rt.setRevoked(true);
        refreshTokenRepository.save(rt);

        return buildAuthResponse(rt.getUser());
    }

    @Override
    @Transactional
    public void logout(String refreshToken) {
        refreshTokenRepository.findByToken(refreshToken)
                .ifPresent(rt -> {
                    rt.setRevoked(true);
                    refreshTokenRepository.save(rt);
                });
    }

    @Override
    @Transactional
    public void sendEmailOtp(OtpRequest request) {
        if (!userRepository.existsByEmail(request.getEmail())) {
            throw new ResourceNotFoundException("User", "email", request.getEmail());
        }
        sendOtpEmail(request.getEmail(), OtpPurpose.EMAIL_VERIFY);
    }

    @Override
    @Transactional
    public void verifyEmail(VerifyOtpRequest request) {
        verifyOtp(request.getEmail(), request.getOtp(), OtpPurpose.EMAIL_VERIFY);
        User user = findUserByEmail(request.getEmail());
        user.setVerified(true);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void sendPasswordResetOtp(OtpRequest request) {
        if (!userRepository.existsByEmail(request.getEmail())) {
            // Silently succeed to prevent user enumeration
            return;
        }
        sendOtpEmail(request.getEmail(), OtpPurpose.PASSWORD_RESET);
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        verifyOtp(request.getEmail(), request.getOtp(), OtpPurpose.PASSWORD_RESET);
        User user = findUserByEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        refreshTokenRepository.revokeAllByUserId(user.getId());
    }

    // ---- Helpers ----

    private AuthResponse buildAuthResponse(User user) {
        String accessToken  = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId(), user.getEmail(), user.getRole().name());

        RefreshToken rt = RefreshToken.builder()
                .user(user)
                .token(refreshToken)
                .expiresAt(Instant.now().plusMillis(refreshTokenExpiry))
                .build();
        refreshTokenRepository.save(rt);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(accessTokenExpiry / 1000)
                .user(UserServiceImpl.toDto(user))
                .build();
    }

    private void sendOtpEmail(String email, OtpPurpose purpose) {
        otpRepository.invalidateAll(email, purpose);

        String code = generateOtp();
        OtpVerification otp = OtpVerification.builder()
                .email(email)
                .otpCode(code)
                .purpose(purpose)
                .expiresAt(Instant.now().plus(otpExpiryMinutes, ChronoUnit.MINUTES))
                .build();
        otpRepository.save(otp);

        String subject = purpose == OtpPurpose.EMAIL_VERIFY
                ? "AgriLive - Verify your email"
                : "AgriLive - Password reset OTP";
        String body = "Your OTP is: " + code + "\nValid for " + otpExpiryMinutes + " minutes.";

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject(subject);
        message.setText(body);
        try {
            mailSender.send(message);
        } catch (Exception ex) {
            log.warn("Failed to send OTP email to {}: {}", email, ex.getMessage());
        }
    }

    private void verifyOtp(String email, String code, OtpPurpose purpose) {
        OtpVerification otp = otpRepository.findLatestUnused(email, purpose)
                .orElseThrow(() -> new BadRequestException("OTP not found or already used"));

        if (otp.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("OTP has expired");
        }
        if (!otp.getOtpCode().equals(code)) {
            throw new BadRequestException("Invalid OTP");
        }

        otp.setUsed(true);
        otpRepository.save(otp);
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private String generateOtp() {
        SecureRandom random = new SecureRandom();
        int num = 100000 + random.nextInt(900000);
        return String.valueOf(num);
    }
}
