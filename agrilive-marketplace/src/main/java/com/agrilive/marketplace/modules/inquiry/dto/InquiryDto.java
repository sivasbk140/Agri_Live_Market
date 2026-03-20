package com.agrilive.marketplace.modules.inquiry.dto;

import com.agrilive.marketplace.modules.inquiry.InquiryStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class InquiryDto {
    private UUID id;
    private UUID listingId;
    private String listingTitle;
    private UUID buyerId;
    private String buyerName;
    private UUID farmerId;
    private String farmerName;
    private BigDecimal offeredPrice;
    private int quantity;
    private String message;
    private InquiryStatus status;
    private BigDecimal counterPrice;
    private String counterMessage;
    private BigDecimal finalPrice;
    private Instant resolvedAt;
    private Instant createdAt;
    private Instant updatedAt;
}
