package com.agrilive.marketplace.modules.listing;

import com.agrilive.marketplace.common.constants.AppConstants;
import com.agrilive.marketplace.common.exception.BadRequestException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.common.exception.UnauthorizedException;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.category.Category;
import com.agrilive.marketplace.modules.category.CategoryRepository;
import com.agrilive.marketplace.modules.listing.dto.CreateListingRequest;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.modules.listing.dto.ListingSearchRequest;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Transactional
    public ListingDto create(UUID farmerId, CreateListingRequest request) {
        User farmer = userRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", farmerId));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));

        Listing listing = Listing.builder()
                .farmer(farmer)
                .category(category)
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .minPrice(request.getMinPrice())
                .unit(request.getUnit())
                .quantity(request.getQuantity())
                .breed(request.getBreed())
                .ageMonths(request.getAgeMonths())
                .weightKg(request.getWeightKg())
                .gender(request.getGender())
                .state(request.getState())
                .district(request.getDistrict())
                .village(request.getVillage())
                .pincode(request.getPincode())
                .negotiable(request.isNegotiable())
                .status(ListingStatus.PENDING_REVIEW)
                .expiresAt(Instant.now().plus(AppConstants.LISTING_EXPIRY_DAYS, ChronoUnit.DAYS))
                .build();

        return toDto(listingRepository.save(listing));
    }

    @Transactional
    public ListingDto update(UUID listingId, UUID farmerId, CreateListingRequest request) {
        Listing listing = findById(listingId);
        if (!listing.getFarmer().getId().equals(farmerId)) {
            throw new UnauthorizedException("You can only edit your own listings");
        }
        if (listing.getStatus() == ListingStatus.SOLD) {
            throw new BadRequestException("Cannot edit a sold listing");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", request.getCategoryId()));

        listing.setCategory(category);
        listing.setTitle(request.getTitle());
        listing.setDescription(request.getDescription());
        listing.setPrice(request.getPrice());
        listing.setMinPrice(request.getMinPrice());
        listing.setUnit(request.getUnit());
        listing.setQuantity(request.getQuantity());
        listing.setBreed(request.getBreed());
        listing.setAgeMonths(request.getAgeMonths());
        listing.setWeightKg(request.getWeightKg());
        listing.setGender(request.getGender());
        listing.setState(request.getState());
        listing.setDistrict(request.getDistrict());
        listing.setVillage(request.getVillage());
        listing.setPincode(request.getPincode());
        listing.setNegotiable(request.isNegotiable());
        listing.setStatus(ListingStatus.PENDING_REVIEW);

        return toDto(listingRepository.save(listing));
    }

    @Transactional
    public ListingDto getById(UUID id) {
        listingRepository.incrementViews(id);
        return toDto(findById(id));
    }

    @Transactional(readOnly = true)
    public PageResponse<ListingDto> search(ListingSearchRequest request) {
        Pageable pageable = buildPageable(request.getSortBy(), request.getPage(), request.getSize());

        Page<Listing> page = listingRepository.search(
                ListingStatus.ACTIVE.name(),
                request.getCategoryId(),
                request.getState(),
                request.getDistrict(),
                request.getMinPrice(),
                request.getMaxPrice(),
                request.getKeyword(),
                request.getGender(),
                pageable);

        return PageResponse.of(page.map(l -> toDto(l)));
    }

    @Transactional(readOnly = true)
    public PageResponse<ListingDto> getMyListings(UUID farmerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return PageResponse.of(listingRepository.findByFarmerId(farmerId, pageable).map(l -> toDto(l)));
    }

    @Transactional
    public void markAsSold(UUID listingId, UUID farmerId) {
        Listing listing = findById(listingId);
        if (!listing.getFarmer().getId().equals(farmerId)) {
            throw new UnauthorizedException();
        }
        listing.setStatus(ListingStatus.SOLD);
        listingRepository.save(listing);
    }

    @Transactional
    public void delete(UUID listingId, UUID userId, boolean isAdmin) {
        Listing listing = findById(listingId);
        if (!isAdmin && !listing.getFarmer().getId().equals(userId)) {
            throw new UnauthorizedException();
        }
        listingRepository.delete(listing);
    }

    @Transactional
    public ListingDto addImage(UUID listingId, UUID farmerId, String imageUrl, boolean isPrimary) {
        Listing listing = findById(listingId);
        if (!listing.getFarmer().getId().equals(farmerId)) {
            throw new UnauthorizedException();
        }
        if (listing.getImages().size() >= AppConstants.LISTING_MAX_IMAGES) {
            throw new BadRequestException("Maximum " + AppConstants.LISTING_MAX_IMAGES + " images allowed per listing");
        }

        if (isPrimary) {
            listing.getImages().forEach(img -> img.setPrimary(false));
        }

        ListingImage image = ListingImage.builder()
                .listing(listing)
                .imageUrl(imageUrl)
                .primary(isPrimary || listing.getImages().isEmpty())
                .sortOrder(listing.getImages().size())
                .build();

        listing.getImages().add(image);
        return toDto(listingRepository.save(listing));
    }

    @Transactional
    public void removeImage(UUID listingId, UUID imageId, UUID farmerId) {
        Listing listing = findById(listingId);
        if (!listing.getFarmer().getId().equals(farmerId)) {
            throw new UnauthorizedException();
        }
        listing.getImages().removeIf(img -> img.getId().equals(imageId));
        listingRepository.save(listing);
    }

    // --- Admin operations ---

    @Transactional
    public ListingDto approve(UUID listingId) {
        Listing listing = findById(listingId);
        listing.setStatus(ListingStatus.ACTIVE);
        listing.setRejectionReason(null);
        return toDto(listingRepository.save(listing));
    }

    @Transactional
    public ListingDto reject(UUID listingId, String reason) {
        Listing listing = findById(listingId);
        listing.setStatus(ListingStatus.REJECTED);
        listing.setRejectionReason(reason);
        return toDto(listingRepository.save(listing));
    }

    @Transactional(readOnly = true)
    public PageResponse<ListingDto> getAllByStatus(ListingStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Listing> listingPage = (status != null)
                ? listingRepository.findByFarmerIdAndStatus(null, status, pageable)
                : listingRepository.findAll(pageable);
        return PageResponse.of(listingPage.map(l -> toDto(l)));
    }

    // --- Helpers ---

    private Listing findById(UUID id) {
        return listingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Listing", "id", id));
    }

    private Pageable buildPageable(String sortBy, int page, int size) {
        int safeSize = Math.min(size, AppConstants.MAX_PAGE_SIZE);
        Sort sort = switch (sortBy != null ? sortBy : "newest") {
            case "price_asc"     -> Sort.by("price").ascending();
            case "price_desc"    -> Sort.by("price").descending();
            case "most_enquired" -> Sort.by("inquiry_count").descending();
            default              -> Sort.by("created_at").descending();
        };
        return PageRequest.of(page, safeSize, sort);
    }

    public static ListingDto toDto(Listing l) {
        List<ListingDto.ImageDto> images = l.getImages().stream()
                .map(img -> ListingDto.ImageDto.builder()
                        .id(img.getId())
                        .imageUrl(img.getImageUrl())
                        .primary(img.isPrimary())
                        .sortOrder(img.getSortOrder())
                        .build())
                .toList();

        return ListingDto.builder()
                .id(l.getId())
                .farmerId(l.getFarmer().getId())
                .farmerName(l.getFarmer().getFullName())
                .farmerPhone(l.getFarmer().getPhone())
                .categoryId(l.getCategory().getId())
                .categoryName(l.getCategory().getName())
                .title(l.getTitle())
                .description(l.getDescription())
                .price(l.getPrice())
                .minPrice(l.getMinPrice())
                .unit(l.getUnit())
                .quantity(l.getQuantity())
                .breed(l.getBreed())
                .ageMonths(l.getAgeMonths())
                .weightKg(l.getWeightKg())
                .gender(l.getGender())
                .state(l.getState())
                .district(l.getDistrict())
                .village(l.getVillage())
                .pincode(l.getPincode())
                .status(l.getStatus())
                .rejectionReason(l.getRejectionReason())
                .negotiable(l.isNegotiable())
                .viewsCount(l.getViewsCount())
                .inquiryCount(l.getInquiryCount())
                .expiresAt(l.getExpiresAt())
                .images(images)
                .createdAt(l.getCreatedAt())
                .updatedAt(l.getUpdatedAt())
                .build();
    }
}
