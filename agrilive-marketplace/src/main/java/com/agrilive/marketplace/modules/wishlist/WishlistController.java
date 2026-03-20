package com.agrilive.marketplace.modules.wishlist;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/wishlist")
@RequiredArgsConstructor
@Tag(name = "Wishlist", description = "Buyer wishlist / saved listings")
public class WishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    @Operation(summary = "Get my saved listings")
    public ResponseEntity<ApiResponse<PageResponse<ListingDto>>> getWishlist(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                wishlistService.getMyWishlist(SecurityUtils.getCurrentUserId(), page, size)));
    }

    @PostMapping("/{listingId}")
    @Operation(summary = "Save listing to wishlist")
    public ResponseEntity<ApiResponse<Map<String, Object>>> save(@PathVariable UUID listingId) {
        return ResponseEntity.ok(ApiResponse.success(
                wishlistService.addToWishlist(SecurityUtils.getCurrentUserId(), listingId)));
    }

    @DeleteMapping("/{listingId}")
    @Operation(summary = "Remove listing from wishlist")
    public ResponseEntity<ApiResponse<Void>> remove(@PathVariable UUID listingId) {
        wishlistService.removeFromWishlist(SecurityUtils.getCurrentUserId(), listingId);
        return ResponseEntity.ok(ApiResponse.ok("Removed from wishlist"));
    }

    @GetMapping("/{listingId}/saved")
    @Operation(summary = "Check if listing is saved")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> isSaved(@PathVariable UUID listingId) {
        boolean saved = wishlistService.isSaved(SecurityUtils.getCurrentUserId(), listingId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("saved", saved)));
    }
}
