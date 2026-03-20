package com.agrilive.marketplace.modules.listing;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.UUID;

@Repository
public interface ListingRepository extends JpaRepository<Listing, UUID> {

    Page<Listing> findByFarmerIdAndStatus(UUID farmerId, ListingStatus status, Pageable pageable);

    Page<Listing> findByFarmerId(UUID farmerId, Pageable pageable);

    @Query(value = """
        SELECT l.* FROM listings l
        WHERE l.status = :status
        AND (:categoryId IS NULL OR l.category_id = :categoryId)
        AND (:state IS NULL OR LOWER(l.state) = LOWER(CAST(:state AS VARCHAR)))
        AND (:district IS NULL OR LOWER(l.district) = LOWER(CAST(:district AS VARCHAR)))
        AND (:minPrice IS NULL OR l.price >= :minPrice)
        AND (:maxPrice IS NULL OR l.price <= :maxPrice)
        AND (:keyword IS NULL OR LOWER(l.title) LIKE LOWER(CONCAT('%', CAST(:keyword AS VARCHAR), '%')))
        AND (:gender IS NULL OR l.gender = CAST(:gender AS VARCHAR))
        """,
        countQuery = """
        SELECT COUNT(*) FROM listings l
        WHERE l.status = :status
        AND (:categoryId IS NULL OR l.category_id = :categoryId)
        AND (:state IS NULL OR LOWER(l.state) = LOWER(CAST(:state AS VARCHAR)))
        AND (:district IS NULL OR LOWER(l.district) = LOWER(CAST(:district AS VARCHAR)))
        AND (:minPrice IS NULL OR l.price >= :minPrice)
        AND (:maxPrice IS NULL OR l.price <= :maxPrice)
        AND (:keyword IS NULL OR LOWER(l.title) LIKE LOWER(CONCAT('%', CAST(:keyword AS VARCHAR), '%')))
        AND (:gender IS NULL OR l.gender = CAST(:gender AS VARCHAR))
        """,
        nativeQuery = true)
    Page<Listing> search(
            @Param("status") String status,
            @Param("categoryId") UUID categoryId,
            @Param("state") String state,
            @Param("district") String district,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("keyword") String keyword,
            @Param("gender") String gender,
            Pageable pageable);

    @Modifying
    @Query("UPDATE Listing l SET l.viewsCount = l.viewsCount + 1 WHERE l.id = :id")
    void incrementViews(@Param("id") UUID id);

    @Modifying
    @Query("UPDATE Listing l SET l.inquiryCount = l.inquiryCount + 1 WHERE l.id = :id")
    void incrementInquiries(@Param("id") UUID id);

    long countByFarmerIdAndStatus(UUID farmerId, ListingStatus status);

    @Query("SELECT COUNT(l) FROM Listing l WHERE l.status = :status")
    long countByStatus(@Param("status") ListingStatus status);

    Page<Listing> findByStatus(ListingStatus status, Pageable pageable);
}
