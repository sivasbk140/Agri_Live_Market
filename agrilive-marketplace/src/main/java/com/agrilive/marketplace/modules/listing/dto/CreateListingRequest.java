package com.agrilive.marketplace.modules.listing.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
public class CreateListingRequest {

    @NotBlank
    @Size(min = 5, max = 300)
    private String title;

    @Size(max = 5000)
    private String description;

    @NotNull
    @DecimalMin("1.00")
    private BigDecimal price;

    @DecimalMin("0.00")
    private BigDecimal minPrice;

    @NotBlank
    private String unit;   // per_head, per_kg, per_lot, per_dozen

    @Min(1)
    private int quantity = 1;

    @NotNull
    private UUID categoryId;

    private String breed;

    @Min(0)
    private Integer ageMonths;

    @DecimalMin("0.00")
    private BigDecimal weightKg;

    @Pattern(regexp = "MALE|FEMALE|MIXED|NA", message = "Gender must be MALE, FEMALE, MIXED, or NA")
    private String gender;

    private String state;
    private String district;
    private String village;

    @Pattern(regexp = "^\\d{6}$", message = "Invalid pincode")
    private String pincode;

    private boolean negotiable = true;
}
