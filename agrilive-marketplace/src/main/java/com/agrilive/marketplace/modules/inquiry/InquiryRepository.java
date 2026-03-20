package com.agrilive.marketplace.modules.inquiry;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface InquiryRepository extends JpaRepository<Inquiry, UUID> {

    Page<Inquiry> findByBuyerIdOrderByCreatedAtDesc(UUID buyerId, Pageable pageable);

    Page<Inquiry> findByFarmerIdOrderByCreatedAtDesc(UUID farmerId, Pageable pageable);

    Page<Inquiry> findByListingIdOrderByCreatedAtDesc(UUID listingId, Pageable pageable);

    boolean existsByBuyerIdAndListingIdAndStatusNot(UUID buyerId, UUID listingId, InquiryStatus status);
}
