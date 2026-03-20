package com.agrilive.marketplace.modules.messaging;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Builder
public class MessageDto {
    private UUID id;
    private UUID inquiryId;
    private UUID senderId;
    private String senderName;
    private String content;
    private boolean read;
    private Instant createdAt;
}
