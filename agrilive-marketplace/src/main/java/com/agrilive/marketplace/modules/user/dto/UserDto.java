package com.agrilive.marketplace.modules.user.dto;

import com.agrilive.marketplace.modules.user.UserRole;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class UserDto {
    private UUID id;
    private String email;
    private String phone;
    private String fullName;
    private UserRole role;
    private String profileImage;
    private String state;
    private String district;
    private String village;
    private String pincode;
    private boolean active;
    private boolean verified;
    private Instant createdAt;
}
