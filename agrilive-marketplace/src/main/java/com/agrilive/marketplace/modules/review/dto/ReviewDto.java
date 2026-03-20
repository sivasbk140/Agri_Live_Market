package com.agrilive.marketplace.modules.review.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class ReviewDto {
    private UUID id;
    private UUID listingId;
    private UUID reviewerId;
    private String reviewerName;
    private UUID farmerId;
    private short rating;
    private String comment;
    private boolean visible;
    private Instant createdAt;
}
