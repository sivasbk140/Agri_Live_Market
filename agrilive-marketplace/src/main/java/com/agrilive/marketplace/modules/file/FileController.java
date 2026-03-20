package com.agrilive.marketplace.modules.file;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.modules.listing.ListingService;
import com.agrilive.marketplace.modules.listing.dto.ListingDto;
import com.agrilive.marketplace.modules.user.UserService;
import com.agrilive.marketplace.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
@Tag(name = "Files", description = "File upload and download")
public class FileController {

    private final FileStorageService fileStorageService;
    private final ListingService listingService;
    private final UserService userService;

    @PostMapping("/listings/{listingId}/images")
    @PreAuthorize("hasRole('FARMER')")
    @Operation(summary = "Upload image for a listing")
    public ResponseEntity<ApiResponse<ListingDto>> uploadListingImage(
            @PathVariable UUID listingId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "primary", defaultValue = "false") boolean primary) {

        String imageUrl = fileStorageService.store(file, "listings/" + listingId);
        UUID farmerId = SecurityUtils.getCurrentUserId();
        ListingDto dto = listingService.addImage(listingId, farmerId, imageUrl, primary);
        return ResponseEntity.ok(ApiResponse.success("Image uploaded", dto));
    }

    @PostMapping("/profile")
    @Operation(summary = "Upload profile image")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadProfileImage(
            @RequestParam("file") MultipartFile file) {

        UUID userId = SecurityUtils.getCurrentUserId();
        String imageUrl = fileStorageService.store(file, "profiles");
        userService.updateProfileImage(userId, imageUrl);
        return ResponseEntity.ok(ApiResponse.success(Map.of("imageUrl", imageUrl)));
    }

    @GetMapping("/**")
    @Operation(summary = "Serve uploaded files (public)")
    public ResponseEntity<byte[]> serveFile(jakarta.servlet.http.HttpServletRequest request) {
        // Extract relative path after /api/v1/files/
        String fullPath = request.getRequestURI();
        String relativePath = fullPath.replaceFirst(".*/api/v1/files/", "");

        byte[] data = fileStorageService.load(relativePath);

        // Detect content type from extension
        String ext = relativePath.contains(".")
                ? relativePath.substring(relativePath.lastIndexOf('.') + 1).toLowerCase()
                : "jpeg";
        MediaType mediaType = switch (ext) {
            case "png"  -> MediaType.IMAGE_PNG;
            case "webp" -> MediaType.parseMediaType("image/webp");
            default     -> MediaType.IMAGE_JPEG;
        };

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header("Cache-Control", "max-age=86400")
                .body(data);
    }
}
