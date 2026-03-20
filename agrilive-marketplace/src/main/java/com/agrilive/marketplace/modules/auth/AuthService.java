package com.agrilive.marketplace.modules.auth;

import com.agrilive.marketplace.modules.auth.dto.*;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refreshToken(RefreshTokenRequest request);
    void logout(String refreshToken);
    void sendEmailOtp(OtpRequest request);
    void verifyEmail(VerifyOtpRequest request);
    void sendPasswordResetOtp(OtpRequest request);
    void resetPassword(ResetPasswordRequest request);
}
