package com.agrilive.marketplace.modules.inquiry.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
public class CreateInquiryRequest {

    @NotNull
    private UUID listingId;

    @DecimalMin("0.01")
    private BigDecimal offeredPrice;

    @Min(1)
    private int quantity = 1;

    @Size(max = 1000)
    private String message;
}
