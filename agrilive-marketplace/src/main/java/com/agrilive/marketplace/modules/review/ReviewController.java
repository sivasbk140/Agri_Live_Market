package com.agrilive.marketplace.modules.review;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.review.dto.CreateReviewRequest;
import com.agrilive.marketplace.modules.review.dto.ReviewDto;
import com.agrilive.marketplace.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Farmer ratings and reviews")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @PreAuthorize("hasRole('BUYER')")
    @Operation(summary = "Post a review on a listing (BUYER only)")
    public ResponseEntity<ApiResponse<ReviewDto>> create(@Valid @RequestBody CreateReviewRequest request) {
        return ResponseEntity.status(201)
                .body(ApiResponse.created(reviewService.create(SecurityUtils.getCurrentUserId(), request)));
    }

    @GetMapping("/farmer/{farmerId}")
    @Operation(summary = "Get reviews for a farmer (public)")
    public ResponseEntity<ApiResponse<PageResponse<ReviewDto>>> getByFarmer(
            @PathVariable UUID farmerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getByFarmer(farmerId, page, size)));
    }

    @GetMapping("/listing/{listingId}")
    @Operation(summary = "Get reviews for a listing (public)")
    public ResponseEntity<ApiResponse<PageResponse<ReviewDto>>> getByListing(
            @PathVariable UUID listingId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getByListing(listingId, page, size)));
    }

    @GetMapping("/farmer/{farmerId}/rating")
    @Operation(summary = "Get average rating for a farmer (public)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFarmerRating(@PathVariable UUID farmerId) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getFarmerRating(farmerId)));
    }

    @PatchMapping("/{id}/visibility")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Toggle review visibility (ADMIN only)")
    public ResponseEntity<ApiResponse<Void>> toggleVisibility(@PathVariable UUID id) {
        reviewService.toggleVisibility(id);
        return ResponseEntity.ok(ApiResponse.ok("Review visibility updated"));
    }
}
