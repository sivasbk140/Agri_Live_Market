package com.agrilive.marketplace.modules.file;

import com.agrilive.marketplace.common.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/jpg");

    private static final long MAX_SIZE = 10 * 1024 * 1024L; // 10MB

    @Value("${app.file.local-upload-dir:uploads}")
    private String uploadDir;

    public String store(MultipartFile file, String folder) {
        validateFile(file);

        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + "." + extension;
        String relativePath = folder + "/" + filename;

        try {
            Path uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path targetPath = uploadPath.resolve(folder).normalize();
            Files.createDirectories(targetPath);
            Files.copy(file.getInputStream(), targetPath.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            log.info("Stored file: {}", relativePath);
            return "/api/v1/files/" + relativePath;
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store file: " + ex.getMessage(), ex);
        }
    }

    public byte[] load(String relativePath) {
        try {
            Path filePath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(relativePath).normalize();
            return Files.readAllBytes(filePath);
        } catch (IOException ex) {
            throw new BadRequestException("File not found: " + relativePath);
        }
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new BadRequestException("Only JPEG, PNG, and WebP images are allowed");
        }
        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("File size must not exceed 10MB");
        }
    }
}
