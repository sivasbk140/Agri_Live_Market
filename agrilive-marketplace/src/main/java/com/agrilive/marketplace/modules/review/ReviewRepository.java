package com.agrilive.marketplace.modules.review;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {

    Page<Review> findByFarmerIdAndVisibleTrueOrderByCreatedAtDesc(UUID farmerId, Pageable pageable);

    Page<Review> findByListingIdAndVisibleTrueOrderByCreatedAtDesc(UUID listingId, Pageable pageable);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.farmer.id = :farmerId AND r.visible = true")
    Double avgRatingByFarmer(UUID farmerId);

    boolean existsByListingIdAndReviewerId(UUID listingId, UUID reviewerId);
}
