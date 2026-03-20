package com.agrilive.marketplace.modules.admin;

import com.agrilive.marketplace.common.exception.BadRequestException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.admin.dto.DashboardStatsDto;
import com.agrilive.marketplace.modules.inquiry.InquiryRepository;
import com.agrilive.marketplace.modules.listing.ListingRepository;
import com.agrilive.marketplace.modules.listing.ListingService;
import com.agrilive.marketplace.modules.listing.ListingStatus;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.modules.notification.NotificationService;
import com.agrilive.marketplace.modules.review.ReviewRepository;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import com.agrilive.marketplace.modules.user.UserRole;
import com.agrilive.marketplace.modules.user.dto.UserDto;
import com.agrilive.marketplace.modules.user.UserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ListingRepository listingRepository;
    private final ListingService listingService;
    private final InquiryRepository inquiryRepository;
    private final ReviewRepository reviewRepository;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStats() {
        return DashboardStatsDto.builder()
                .totalUsers(userRepository.count())
                .totalFarmers(userRepository.findByRole(UserRole.FARMER, PageRequest.of(0, 1)).getTotalElements())
                .totalBuyers(userRepository.findByRole(UserRole.BUYER, PageRequest.of(0, 1)).getTotalElements())
                .totalListings(listingRepository.count())
                .activeListings(listingRepository.countByStatus(ListingStatus.ACTIVE))
                .pendingReviewListings(listingRepository.countByStatus(ListingStatus.PENDING_REVIEW))
                .totalInquiries(inquiryRepository.count())
                .totalReviews(reviewRepository.count())
                .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<UserDto> getUsers(UserRole role, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (role != null) {
            return PageResponse.of(userRepository.findByRole(role, pageable).map(u -> UserServiceImpl.toDto(u)));
        }
        return PageResponse.of(userRepository.findAll(pageable).map(u -> UserServiceImpl.toDto(u)));
    }

    @Transactional
    public UserDto toggleUserActive(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        user.setActive(!user.isActive());
        return UserServiceImpl.toDto(userRepository.save(user));
    }

    @Transactional
    public UserDto promoteToAdmin(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        user.setRole(UserRole.ADMIN);
        return UserServiceImpl.toDto(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public PageResponse<ListingDto> getPendingListings(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").ascending());
        return PageResponse.of(
                listingRepository.findByStatus(ListingStatus.PENDING_REVIEW, pageable)
                        .map(l -> ListingService.toDto(l)));
    }

    @Transactional
    public ListingDto approveListing(UUID listingId) {
        ListingDto dto = listingService.approve(listingId);
        notificationService.notify(dto.getFarmerId(), "LISTING_APPROVED",
                "Listing Approved!", "Your listing '" + dto.getTitle() + "' is now live.", listingId);
        return dto;
    }

    @Transactional
    public ListingDto rejectListing(UUID listingId, String reason) {
        if (reason == null || reason.isBlank()) {
            throw new BadRequestException("Rejection reason is required");
        }
        ListingDto dto = listingService.reject(listingId, reason);
        notificationService.notify(dto.getFarmerId(), "LISTING_REJECTED",
                "Listing Rejected", "Your listing '" + dto.getTitle() + "' was rejected: " + reason, listingId);
        return dto;
    }
}
