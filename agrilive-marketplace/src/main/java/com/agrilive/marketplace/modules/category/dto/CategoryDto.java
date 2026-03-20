package com.agrilive.marketplace.modules.category.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class CategoryDto {
    private UUID id;
    private String name;
    private String slug;
    private String description;
    private String iconUrl;
    private UUID parentId;
    private boolean active;
    private int sortOrder;
}
