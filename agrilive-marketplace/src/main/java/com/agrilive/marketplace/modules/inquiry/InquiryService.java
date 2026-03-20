package com.agrilive.marketplace.modules.inquiry;

import com.agrilive.marketplace.common.exception.BadRequestException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.common.exception.UnauthorizedException;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.inquiry.dto.CreateInquiryRequest;
import com.agrilive.marketplace.modules.inquiry.dto.InquiryDto;
import com.agrilive.marketplace.modules.inquiry.dto.RespondInquiryRequest;
import com.agrilive.marketplace.modules.listing.Listing;
import com.agrilive.marketplace.modules.listing.ListingRepository;
import com.agrilive.marketplace.modules.listing.ListingStatus;
import com.agrilive.marketplace.modules.notification.NotificationService;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InquiryService {

    private final InquiryRepository inquiryRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public InquiryDto createInquiry(UUID buyerId, CreateInquiryRequest request) {
        Listing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing", "id", request.getListingId()));

        if (listing.getStatus() != ListingStatus.ACTIVE) {
            throw new BadRequestException("This listing is not available for inquiries");
        }
        if (listing.getFarmer().getId().equals(buyerId)) {
            throw new BadRequestException("Cannot inquire on your own listing");
        }

        User buyer = userRepository.findById(buyerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", buyerId));

        Inquiry inquiry = Inquiry.builder()
                .listing(listing)
                .buyer(buyer)
                .farmer(listing.getFarmer())
                .offeredPrice(request.getOfferedPrice())
                .quantity(request.getQuantity())
                .message(request.getMessage())
                .status(InquiryStatus.PENDING)
                .build();

        inquiry = inquiryRepository.save(inquiry);
        listingRepository.incrementInquiries(listing.getId());

        notificationService.notify(
                listing.getFarmer().getId(),
                "NEW_INQUIRY",
                "New inquiry received",
                buyer.getFullName() + " sent an inquiry on: " + listing.getTitle(),
                inquiry.getId());

        return toDto(inquiry);
    }

    @Transactional
    public InquiryDto respond(UUID inquiryId, UUID farmerId, RespondInquiryRequest request) {
        Inquiry inquiry = findById(inquiryId);

        if (!inquiry.getFarmer().getId().equals(farmerId)) {
            throw new UnauthorizedException("Only the listing farmer can respond");
        }
        if (inquiry.getStatus() == InquiryStatus.ACCEPTED
                || inquiry.getStatus() == InquiryStatus.REJECTED
                || inquiry.getStatus() == InquiryStatus.CLOSED) {
            throw new BadRequestException("Inquiry is already " + inquiry.getStatus());
        }

        switch (request.getAction().toUpperCase()) {
            case "ACCEPT" -> {
                inquiry.setStatus(InquiryStatus.ACCEPTED);
                inquiry.setFinalPrice(inquiry.getOfferedPrice());
                inquiry.setResolvedAt(Instant.now());
                notificationService.notify(inquiry.getBuyer().getId(), "INQUIRY_ACCEPTED",
                        "Inquiry Accepted!", "Your inquiry on " + inquiry.getListing().getTitle() + " was accepted.",
                        inquiry.getId());
            }
            case "COUNTER" -> {
                if (request.getCounterPrice() == null) {
                    throw new BadRequestException("Counter price is required for COUNTER action");
                }
                inquiry.setStatus(InquiryStatus.NEGOTIATING);
                inquiry.setCounterPrice(request.getCounterPrice());
                inquiry.setCounterMessage(request.getCounterMessage());
                notificationService.notify(inquiry.getBuyer().getId(), "INQUIRY_COUNTER",
                        "Counter offer received",
                        "Farmer offered " + request.getCounterPrice() + " on: " + inquiry.getListing().getTitle(),
                        inquiry.getId());
            }
            case "REJECT" -> {
                inquiry.setStatus(InquiryStatus.REJECTED);
                inquiry.setResolvedAt(Instant.now());
                notificationService.notify(inquiry.getBuyer().getId(), "INQUIRY_REJECTED",
                        "Inquiry Rejected",
                        "Your inquiry on " + inquiry.getListing().getTitle() + " was declined.",
                        inquiry.getId());
            }
            default -> throw new BadRequestException("Invalid action. Use ACCEPT, COUNTER, or REJECT");
        }

        return toDto(inquiryRepository.save(inquiry));
    }

    @Transactional
    public InquiryDto buyerAcceptCounter(UUID inquiryId, UUID buyerId) {
        Inquiry inquiry = findById(inquiryId);
        if (!inquiry.getBuyer().getId().equals(buyerId)) {
            throw new UnauthorizedException();
        }
        if (inquiry.getStatus() != InquiryStatus.NEGOTIATING) {
            throw new BadRequestException("No counter offer to accept");
        }
        inquiry.setStatus(InquiryStatus.ACCEPTED);
        inquiry.setFinalPrice(inquiry.getCounterPrice());
        inquiry.setResolvedAt(Instant.now());

        notificationService.notify(inquiry.getFarmer().getId(), "COUNTER_ACCEPTED",
                "Counter Accepted!",
                inquiry.getBuyer().getFullName() + " accepted your counter offer.",
                inquiry.getId());

        return toDto(inquiryRepository.save(inquiry));
    }

    @Transactional(readOnly = true)
    public PageResponse<InquiryDto> getBuyerInquiries(UUID buyerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.of(inquiryRepository.findByBuyerIdOrderByCreatedAtDesc(buyerId, pageable).map(i -> toDto(i)));
    }

    @Transactional(readOnly = true)
    public PageResponse<InquiryDto> getFarmerInquiries(UUID farmerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.of(inquiryRepository.findByFarmerIdOrderByCreatedAtDesc(farmerId, pageable).map(i -> toDto(i)));
    }

    @Transactional(readOnly = true)
    public InquiryDto getById(UUID inquiryId, UUID userId) {
        Inquiry inquiry = findById(inquiryId);
        if (!inquiry.getBuyer().getId().equals(userId) && !inquiry.getFarmer().getId().equals(userId)) {
            throw new UnauthorizedException("Access denied");
        }
        return toDto(inquiry);
    }

    private Inquiry findById(UUID id) {
        return inquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry", "id", id));
    }

    private InquiryDto toDto(Inquiry i) {
        return InquiryDto.builder()
                .id(i.getId())
                .listingId(i.getListing().getId())
                .listingTitle(i.getListing().getTitle())
                .buyerId(i.getBuyer().getId())
                .buyerName(i.getBuyer().getFullName())
                .farmerId(i.getFarmer().getId())
                .farmerName(i.getFarmer().getFullName())
                .offeredPrice(i.getOfferedPrice())
                .quantity(i.getQuantity())
                .message(i.getMessage())
                .status(i.getStatus())
                .counterPrice(i.getCounterPrice())
                .counterMessage(i.getCounterMessage())
                .finalPrice(i.getFinalPrice())
                .resolvedAt(i.getResolvedAt())
                .createdAt(i.getCreatedAt())
                .updatedAt(i.getUpdatedAt())
                .build();
    }
}
