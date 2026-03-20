package com.agrilive.marketplace.modules.listing;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.listing.dto.CreateListingRequest;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.modules.listing.dto.ListingSearchRequest;
import com.agrilive.marketplace.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/listings")
@RequiredArgsConstructor
@Tag(name = "Listings", description = "Livestock and agri product listings")
public class ListingController {

    private final ListingService listingService;

    @GetMapping
    @Operation(summary = "Search and filter listings (public)")
    public ResponseEntity<ApiResponse<PageResponse<ListingDto>>> search(
            @ModelAttribute ListingSearchRequest request) {
        return ResponseEntity.ok(ApiResponse.success(listingService.search(request)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get listing details (public)")
    public ResponseEntity<ApiResponse<ListingDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(listingService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Create a listing (FARMER only)")
    public ResponseEntity<ApiResponse<ListingDto>> create(@Valid @RequestBody CreateListingRequest request) {
        UUID farmerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.status(201)
                .body(ApiResponse.created("Listing submitted for review", listingService.create(farmerId, request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Update a listing (FARMER only)")
    public ResponseEntity<ApiResponse<ListingDto>> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreateListingRequest request) {
        UUID farmerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.success(listingService.update(id, farmerId, request)));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Get my listings (FARMER only)")
    public ResponseEntity<ApiResponse<PageResponse<ListingDto>>> getMyListings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        UUID farmerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.success(listingService.getMyListings(farmerId, page, size)));
    }

    @PatchMapping("/{id}/sold")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Mark listing as sold (FARMER only)")
    public ResponseEntity<ApiResponse<Void>> markSold(@PathVariable UUID id) {
        listingService.markAsSold(id, SecurityUtils.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok("Listing marked as sold"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER','ADMIN')")
    @Operation(summary = "Delete a listing")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        boolean isAdmin = SecurityUtils.hasRole("ADMIN");
        listingService.delete(id, SecurityUtils.getCurrentUserId(), isAdmin);
        return ResponseEntity.ok(ApiResponse.ok("Listing deleted"));
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Add image URL to listing (FARMER only)")
    public ResponseEntity<ApiResponse<ListingDto>> addImage(
            @PathVariable UUID id,
            @RequestParam String imageUrl,
            @RequestParam(defaultValue = "false") boolean primary) {
        UUID farmerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.success(listingService.addImage(id, farmerId, imageUrl, primary)));
    }

    @DeleteMapping("/{listingId}/images/{imageId}")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Remove image from listing (FARMER only)")
    public ResponseEntity<ApiResponse<Void>> removeImage(
            @PathVariable UUID listingId,
            @PathVariable UUID imageId) {
        listingService.removeImage(listingId, imageId, SecurityUtils.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok("Image removed"));
    }
}
