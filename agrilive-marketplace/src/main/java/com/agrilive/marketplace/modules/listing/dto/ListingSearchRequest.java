package com.agrilive.marketplace.modules.listing.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
public class ListingSearchRequest {
    private String keyword;
    private UUID categoryId;
    private String state;
    private String district;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private String gender;
    private String sortBy;   // newest | price_asc | price_desc | most_enquired
    private int page = 0;
    private int size = 20;
}
