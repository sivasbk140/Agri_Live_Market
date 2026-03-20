package com.agrilive.marketplace.modules.messaging;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ChatMessagePayload {
    private UUID inquiryId;
    private String content;
}
