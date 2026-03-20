package com.agrilive.marketplace.modules.user;

import com.agrilive.marketplace.common.exception.ConflictException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.modules.user.dto.UpdateProfileRequest;
import com.agrilive.marketplace.modules.user.dto.UserDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDto getProfile(UUID userId) {
        return toDto(findById(userId));
    }

    @Override
    @Transactional
    public UserDto updateProfile(UUID userId, UpdateProfileRequest request) {
        User user = findById(userId);

        if (request.getPhone() != null && !request.getPhone().equals(user.getPhone())) {
            if (userRepository.existsByPhone(request.getPhone())) {
                throw new ConflictException("Phone number already in use");
            }
            user.setPhone(request.getPhone());
        }

        user.setFullName(request.getFullName());
        user.setState(request.getState());
        user.setDistrict(request.getDistrict());
        user.setVillage(request.getVillage());
        user.setPincode(request.getPincode());

        return toDto(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserDto updateProfileImage(UUID userId, String imageUrl) {
        User user = findById(userId);
        user.setProfileImage(imageUrl);
        return toDto(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getPublicProfile(UUID userId) {
        return toDto(findById(userId));
    }

    private User findById(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
    }

    public static UserDto toDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .phone(user.getPhone())
                .fullName(user.getFullName())
                .role(user.getRole())
                .profileImage(user.getProfileImage())
                .state(user.getState())
                .district(user.getDistrict())
                .village(user.getVillage())
                .pincode(user.getPincode())
                .active(user.isActive())
                .verified(user.isVerified())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
