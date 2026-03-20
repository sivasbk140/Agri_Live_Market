package com.agrilive.marketplace.modules.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApproveRejectRequest {
    private String reason; // Required only for REJECT action
}
