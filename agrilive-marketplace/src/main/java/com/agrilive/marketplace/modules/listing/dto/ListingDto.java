package com.agrilive.marketplace.modules.listing.dto;

import com.agrilive.marketplace.modules.listing.ListingStatus;
import com.agrilive.marketplace.modules.user.dto.UserDto;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class ListingDto {
    private UUID id;
    private UUID farmerId;
    private String farmerName;
    private String farmerPhone;
    private UUID categoryId;
    private String categoryName;
    private String title;
    private String description;
    private BigDecimal price;
    private BigDecimal minPrice;
    private String unit;
    private int quantity;
    private String breed;
    private Integer ageMonths;
    private BigDecimal weightKg;
    private String gender;
    private String state;
    private String district;
    private String village;
    private String pincode;
    private ListingStatus status;
    private String rejectionReason;
    private boolean negotiable;
    private int viewsCount;
    private int inquiryCount;
    private Instant expiresAt;
    private List<ImageDto> images;
    private Instant createdAt;
    private Instant updatedAt;

    @Getter
    @Builder
    public static class ImageDto {
        private UUID id;
        private String imageUrl;
        private boolean primary;
        private int sortOrder;
    }
}
