package com.agrilive.marketplace.modules.listing;

import com.agrilive.marketplace.modules.category.Category;
import com.agrilive.marketplace.modules.user.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "listings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Column(name = "min_price", precision = 12, scale = 2)
    private BigDecimal minPrice;

    @Column(nullable = false)
    private String unit;

    @Column(nullable = false)
    private int quantity;

    private String breed;

    @Column(name = "age_months")
    private Integer ageMonths;

    @Column(name = "weight_kg", precision = 8, scale = 2)
    private BigDecimal weightKg;

    private String gender;
    private String state;
    private String district;
    private String village;
    private String pincode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ListingStatus status;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Column(name = "is_negotiable", nullable = false)
    private boolean negotiable = true;

    @Column(name = "views_count", nullable = false)
    private int viewsCount = 0;

    @Column(name = "inquiry_count", nullable = false)
    private int inquiryCount = 0;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @OneToMany(mappedBy = "listing", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<ListingImage> images = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
