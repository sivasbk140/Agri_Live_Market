package com.agrilive.marketplace.modules.admin.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DashboardStatsDto {
    private long totalUsers;
    private long totalFarmers;
    private long totalBuyers;
    private long totalListings;
    private long activeListings;
    private long pendingReviewListings;
    private long totalInquiries;
    private long totalReviews;
}
