package com.agrilive.marketplace.modules.review.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class CreateReviewRequest {

    @NotNull
    private UUID listingId;

    @Min(1) @Max(5)
    private short rating;

    @Size(max = 2000)
    private String comment;
}
