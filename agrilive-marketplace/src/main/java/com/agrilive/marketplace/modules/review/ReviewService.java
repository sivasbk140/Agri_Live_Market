package com.agrilive.marketplace.modules.review;

import com.agrilive.marketplace.common.exception.ConflictException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.listing.Listing;
import com.agrilive.marketplace.modules.listing.ListingRepository;
import com.agrilive.marketplace.modules.review.dto.CreateReviewRequest;
import com.agrilive.marketplace.modules.review.dto.ReviewDto;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReviewDto create(UUID reviewerId, CreateReviewRequest request) {
        if (reviewRepository.existsByListingIdAndReviewerId(request.getListingId(), reviewerId)) {
            throw new ConflictException("You have already reviewed this listing");
        }

        Listing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing", "id", request.getListingId()));

        User reviewer = userRepository.findById(reviewerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", reviewerId));

        Review review = Review.builder()
                .listing(listing)
                .reviewer(reviewer)
                .farmer(listing.getFarmer())
                .rating(request.getRating())
                .comment(request.getComment())
                .visible(true)
                .build();

        return toDto(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public PageResponse<ReviewDto> getByFarmer(UUID farmerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.of(
                reviewRepository.findByFarmerIdAndVisibleTrueOrderByCreatedAtDesc(farmerId, pageable).map(r -> toDto(r)));
    }

    @Transactional(readOnly = true)
    public PageResponse<ReviewDto> getByListing(UUID listingId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.of(
                reviewRepository.findByListingIdAndVisibleTrueOrderByCreatedAtDesc(listingId, pageable).map(r -> toDto(r)));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getFarmerRating(UUID farmerId) {
        Double avg = reviewRepository.avgRatingByFarmer(farmerId);
        return Map.of("averageRating", avg != null ? avg : 0.0);
    }

    @Transactional
    public void toggleVisibility(UUID reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));
        review.setVisible(!review.isVisible());
        reviewRepository.save(review);
    }

    private ReviewDto toDto(Review r) {
        return ReviewDto.builder()
                .id(r.getId())
                .listingId(r.getListing().getId())
                .reviewerId(r.getReviewer().getId())
                .reviewerName(r.getReviewer().getFullName())
                .farmerId(r.getFarmer().getId())
                .rating(r.getRating())
                .comment(r.getComment())
                .visible(r.isVisible())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
