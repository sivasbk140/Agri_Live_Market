package com.agrilive.marketplace.modules.admin;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.admin.dto.ApproveRejectRequest;
import com.agrilive.marketplace.modules.admin.dto.DashboardStatsDto;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.modules.user.UserRole;
import com.agrilive.marketplace.modules.user.dto.UserDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin-only platform management endpoints")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    @Operation(summary = "Platform dashboard statistics")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getDashboardStats()));
    }

    // --- User Management ---

    @GetMapping("/users")
    @Operation(summary = "List all users, optionally filter by role")
    public ResponseEntity<ApiResponse<PageResponse<UserDto>>> getUsers(
            @RequestParam(required = false) UserRole role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getUsers(role, page, size)));
    }

    @PatchMapping("/users/{id}/toggle-active")
    @Operation(summary = "Activate / Deactivate a user account")
    public ResponseEntity<ApiResponse<UserDto>> toggleUserActive(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.toggleUserActive(id)));
    }

    @PatchMapping("/users/{id}/promote-admin")
    @Operation(summary = "Promote a user to ADMIN role")
    public ResponseEntity<ApiResponse<UserDto>> promoteAdmin(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(adminService.promoteToAdmin(id)));
    }

    // --- Listing Moderation ---

    @GetMapping("/listings/pending")
    @Operation(summary = "Get all listings pending review")
    public ResponseEntity<ApiResponse<PageResponse<ListingDto>>> getPendingListings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(adminService.getPendingListings(page, size)));
    }

    @PatchMapping("/listings/{id}/approve")
    @Operation(summary = "Approve a listing")
    public ResponseEntity<ApiResponse<ListingDto>> approve(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success("Listing approved", adminService.approveListing(id)));
    }

    @PatchMapping("/listings/{id}/reject")
    @Operation(summary = "Reject a listing with reason")
    public ResponseEntity<ApiResponse<ListingDto>> reject(
            @PathVariable UUID id,
            @RequestBody ApproveRejectRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Listing rejected", adminService.rejectListing(id, request.getReason())));
    }
}
