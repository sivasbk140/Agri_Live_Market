package com.agrilive.marketplace.modules.category;

import com.agrilive.marketplace.common.exception.ConflictException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.modules.category.dto.CategoryDto;
import com.agrilive.marketplace.modules.category.dto.CategoryRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllActive() {
        return categoryRepository.findByActiveTrueOrderBySortOrderAsc()
                .stream().map(c -> toDto(c)).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getAll() {
        return categoryRepository.findAll()
                .stream().map(c -> toDto(c)).toList();
    }

    @Transactional(readOnly = true)
    public CategoryDto getById(UUID id) {
        return toDto(findById(id));
    }

    @Transactional
    public CategoryDto create(CategoryRequest request) {
        if (categoryRepository.existsByNameIgnoreCase(request.getName())) {
            throw new ConflictException("Category with name '" + request.getName() + "' already exists");
        }

        Category category = Category.builder()
                .name(request.getName())
                .slug(toSlug(request.getName()))
                .description(request.getDescription())
                .iconUrl(request.getIconUrl())
                .sortOrder(request.getSortOrder())
                .active(true)
                .build();

        if (request.getParentId() != null) {
            category.setParent(findById(request.getParentId()));
        }

        return toDto(categoryRepository.save(category));
    }

    @Transactional
    public CategoryDto update(UUID id, CategoryRequest request) {
        Category category = findById(id);
        category.setName(request.getName());
        category.setSlug(toSlug(request.getName()));
        category.setDescription(request.getDescription());
        category.setIconUrl(request.getIconUrl());
        category.setSortOrder(request.getSortOrder());
        return toDto(categoryRepository.save(category));
    }

    @Transactional
    public void toggleActive(UUID id) {
        Category category = findById(id);
        category.setActive(!category.isActive());
        categoryRepository.save(category);
    }

    private Category findById(UUID id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));
    }

    private CategoryDto toDto(Category c) {
        return CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .slug(c.getSlug())
                .description(c.getDescription())
                .iconUrl(c.getIconUrl())
                .parentId(c.getParent() != null ? c.getParent().getId() : null)
                .active(c.isActive())
                .sortOrder(c.getSortOrder())
                .build();
    }

    private String toSlug(String name) {
        String normalized = Normalizer.normalize(name, Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("[^\\p{ASCII}]");
        return pattern.matcher(normalized)
                .replaceAll("")
                .toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .strip();
    }
}
