package com.agrilive.marketplace.modules.user;

import com.agrilive.marketplace.modules.user.dto.UpdateProfileRequest;
import com.agrilive.marketplace.modules.user.dto.UserDto;

import java.util.UUID;

public interface UserService {
    UserDto getProfile(UUID userId);
    UserDto updateProfile(UUID userId, UpdateProfileRequest request);
    UserDto updateProfileImage(UUID userId, String imageUrl);
    UserDto getPublicProfile(UUID userId);
}
