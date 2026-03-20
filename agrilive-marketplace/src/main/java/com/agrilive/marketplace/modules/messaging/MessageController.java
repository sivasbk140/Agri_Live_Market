package com.agrilive.marketplace.modules.messaging;

import com.agrilive.marketplace.common.response.ApiResponse;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@Controller
@RequiredArgsConstructor
@Tag(name = "Messages", description = "Real-time chat per inquiry")
public class MessageController {

    private final MessageService messageService;

    // WebSocket endpoint — clients publish to /app/chat
    @MessageMapping("/chat")
    public void handleWebSocketMessage(@Payload ChatMessagePayload payload, Principal principal) {
        UUID senderId = UUID.fromString(principal.getName());
        messageService.sendMessage(senderId, payload.getInquiryId(), payload.getContent());
    }

    // REST fallback for HTTP clients
    @PostMapping("/api/v1/messages")
    @ResponseBody
    @Operation(summary = "Send message via REST (fallback)")
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(@RequestBody ChatMessagePayload payload) {
        UUID senderId = SecurityUtils.getCurrentUserId();
        MessageDto dto = messageService.sendMessage(senderId, payload.getInquiryId(), payload.getContent());
        return ResponseEntity.status(201).body(ApiResponse.created(dto));
    }

    @GetMapping("/api/v1/messages/{inquiryId}")
    @ResponseBody
    @Operation(summary = "Get messages for an inquiry thread")
    public ResponseEntity<ApiResponse<PageResponse<MessageDto>>> getMessages(
            @PathVariable UUID inquiryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        UUID userId = SecurityUtils.getCurrentUserId();
        return ResponseEntity.ok(ApiResponse.success(messageService.getMessages(inquiryId, userId, page, size)));
    }

    @PatchMapping("/api/v1/messages/{inquiryId}/read")
    @ResponseBody
    @Operation(summary = "Mark conversation as read")
    public ResponseEntity<ApiResponse<Void>> markRead(@PathVariable UUID inquiryId) {
        messageService.markAsRead(inquiryId, SecurityUtils.getCurrentUserId());
        return ResponseEntity.ok(ApiResponse.ok("Marked as read"));
    }
}
