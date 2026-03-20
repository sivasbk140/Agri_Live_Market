package com.agrilive.marketplace.modules.auth.dto;

import com.agrilive.marketplace.modules.user.dto.UserDto;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private long expiresIn;
    private UserDto user;
}
