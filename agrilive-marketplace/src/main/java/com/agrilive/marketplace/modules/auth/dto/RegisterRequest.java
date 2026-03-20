package com.agrilive.marketplace.modules.auth.dto;

import com.agrilive.marketplace.modules.user.UserRole;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {

    @NotBlank
    @Email(message = "Invalid email address")
    private String email;

    @NotBlank
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Invalid Indian mobile number")
    private String phone;

    @NotBlank
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank
    @Size(min = 2, max = 150)
    private String fullName;

    @NotNull
    private UserRole role;  // FARMER or BUYER (ADMIN cannot self-register)

    private String state;
    private String district;
    private String village;

    @Pattern(regexp = "^\\d{6}$", message = "Invalid pincode")
    private String pincode;
}
