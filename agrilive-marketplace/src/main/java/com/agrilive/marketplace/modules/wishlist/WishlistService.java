package com.agrilive.marketplace.modules.wishlist;

import com.agrilive.marketplace.common.exception.BadRequestException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.listing.Listing;
import com.agrilive.marketplace.modules.listing.ListingRepository;
import com.agrilive.marketplace.modules.listing.ListingService;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;

    @Transactional
    public Map<String, Object> addToWishlist(UUID userId, UUID listingId) {
        if (wishlistRepository.existsByUserIdAndListingId(userId, listingId)) {
            throw new BadRequestException("Listing already in wishlist");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing", "id", listingId));

        Wishlist w = Wishlist.builder().user(user).listing(listing).build();
        wishlistRepository.save(w);

        return Map.of("saved", true, "listingId", listingId);
    }

    @Transactional
    public void removeFromWishlist(UUID userId, UUID listingId) {
        Wishlist w = wishlistRepository.findByUserIdAndListingId(userId, listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist entry not found"));
        wishlistRepository.delete(w);
    }

    @Transactional(readOnly = true)
    public PageResponse<ListingDto> getMyWishlist(UUID userId, int page, int size) {
        return PageResponse.of(
                wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size))
                        .map(w -> ListingService.toDto(w.getListing())));
    }

    @Transactional(readOnly = true)
    public boolean isSaved(UUID userId, UUID listingId) {
        return wishlistRepository.existsByUserIdAndListingId(userId, listingId);
    }
}
