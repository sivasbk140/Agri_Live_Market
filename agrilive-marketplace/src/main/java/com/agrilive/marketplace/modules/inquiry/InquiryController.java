package com.agrilive.marketplace.modules.inquiry;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.inquiry.dto.CreateInquiryRequest;
import com.agrilive.marketplace.modules.inquiry.dto.InquiryDto;
import com.agrilive.marketplace.modules.inquiry.dto.RespondInquiryRequest;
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
@RequestMapping("/api/v1/inquiries")
@RequiredArgsConstructor
@Tag(name = "Inquiries", description = "Price inquiry and negotiation engine")
public class InquiryController {

    private final InquiryService inquiryService;

    @PostMapping
    @PreAuthorize("hasRole('BUYER')")
    @Operation(summary = "Send inquiry / Get Best Price request (BUYER)")
    public ResponseEntity<ApiResponse<InquiryDto>> create(@Valid @RequestBody CreateInquiryRequest request) {
        UUID buyerId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.status(201)
                .body(ApiResponse.created("Inquiry sent", inquiryService.createInquiry(buyerId, request)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get inquiry details")
    public ResponseEntity<ApiResponse<InquiryDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(inquiryService.getById(id, SecurityUtils.getCurrentUserId())));
    }

    @PostMapping("/{id}/respond")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Respond to an inquiry: ACCEPT | COUNTER | REJECT (FARMER)")
    public ResponseEntity<ApiResponse<InquiryDto>> respond(
            @PathVariable UUID id,
            @Valid @RequestBody RespondInquiryRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                inquiryService.respond(id, SecurityUtils.getCurrentUserId(), request)));
    }

    @PostMapping("/{id}/accept-counter")
    @PreAuthorize("hasRole('BUYER')")
    @Operation(summary = "Buyer accepts farmer's counter offer (BUYER)")
    public ResponseEntity<ApiResponse<InquiryDto>> acceptCounter(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(
                inquiryService.buyerAcceptCounter(id, SecurityUtils.getCurrentUserId())));
    }

    @GetMapping("/my/buyer")
    @PreAuthorize("hasRole('BUYER')")
    @Operation(summary = "Get all my inquiries as Buyer")
    public ResponseEntity<ApiResponse<PageResponse<InquiryDto>>> getMyBuyerInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                inquiryService.getBuyerInquiries(SecurityUtils.getCurrentUserId(), page, size)));
    }

    @GetMapping("/my/farmer")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Get all inquiries received as Farmer")
    public ResponseEntity<ApiResponse<PageResponse<InquiryDto>>> getMyFarmerInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                inquiryService.getFarmerInquiries(SecurityUtils.getCurrentUserId(), page, size)));
    }
}
