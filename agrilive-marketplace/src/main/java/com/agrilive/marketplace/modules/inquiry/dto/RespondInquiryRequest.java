package com.agrilive.marketplace.modules.inquiry.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class RespondInquiryRequest {

    @NotNull
    private String action;  // ACCEPT | COUNTER | REJECT

    private BigDecimal counterPrice;

    @Size(max = 1000)
    private String counterMessage;
}
