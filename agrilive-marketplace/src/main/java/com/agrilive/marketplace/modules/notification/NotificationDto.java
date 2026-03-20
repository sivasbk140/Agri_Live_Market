package com.agrilive.marketplace.modules.notification;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class NotificationDto {
    private UUID id;
    private String type;
    private String title;
    private String body;
    private UUID referenceId;
    private boolean read;
    private Instant createdAt;
}
