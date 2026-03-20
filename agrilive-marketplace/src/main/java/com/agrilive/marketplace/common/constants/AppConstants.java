package com.agrilive.marketplace.common.constants;

public final class AppConstants {

    private AppConstants() {}

    public static final String API_V1 = "/api/v1";

    // JWT
    public static final String AUTHORIZATION_HEADER = "Authorization";
    public static final String BEARER_PREFIX        = "Bearer ";

    // Pagination defaults
    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE     = 100;

    // Listing
    public static final int LISTING_MAX_IMAGES = 8;
    public static final int LISTING_EXPIRY_DAYS = 90;

    // OTP
    public static final int OTP_LENGTH = 6;

    // Roles
    public static final String ROLE_ADMIN  = "ADMIN";
    public static final String ROLE_FARMER = "FARMER";
    public static final String ROLE_BUYER  = "BUYER";
}
