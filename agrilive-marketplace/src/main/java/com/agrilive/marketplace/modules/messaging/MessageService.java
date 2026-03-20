package com.agrilive.marketplace.modules.messaging;

import com.agrilive.marketplace.common.exception.BadRequestException;
import com.agrilive.marketplace.common.exception.ResourceNotFoundException;
import com.agrilive.marketplace.common.exception.UnauthorizedException;
import com.agrilive.marketplace.common.response.PageResponse;
import com.agrilive.marketplace.modules.inquiry.Inquiry;
import com.agrilive.marketplace.modules.inquiry.InquiryRepository;
import com.agrilive.marketplace.modules.user.User;
import com.agrilive.marketplace.modules.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final InquiryRepository inquiryRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public MessageDto sendMessage(UUID senderId, UUID inquiryId, String content) {
        if (content == null || content.isBlank()) {
            throw new BadRequestException("Message content cannot be empty");
        }

        Inquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry", "id", inquiryId));

        boolean isParticipant = inquiry.getBuyer().getId().equals(senderId)
                || inquiry.getFarmer().getId().equals(senderId);
        if (!isParticipant) {
            throw new UnauthorizedException("You are not a participant in this conversation");
        }

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", senderId));

        Message message = Message.builder()
                .inquiry(inquiry)
                .sender(sender)
                .content(content)
                .build();

        message = messageRepository.save(message);
        MessageDto dto = toDto(message);

        // Push via WebSocket to both participants
        UUID recipientId = inquiry.getBuyer().getId().equals(senderId)
                ? inquiry.getFarmer().getId()
                : inquiry.getBuyer().getId();

        messagingTemplate.convertAndSendToUser(recipientId.toString(), "/queue/messages", dto);

        return dto;
    }

    @Transactional(readOnly = true)
    public PageResponse<MessageDto> getMessages(UUID inquiryId, UUID userId, int page, int size) {
        Inquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> new ResourceNotFoundException("Inquiry", "id", inquiryId));

        boolean isParticipant = inquiry.getBuyer().getId().equals(userId)
                || inquiry.getFarmer().getId().equals(userId);
        if (!isParticipant) {
            throw new UnauthorizedException("Access denied");
        }

        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.of(
                messageRepository.findByInquiryIdOrderByCreatedAtAsc(inquiryId, pageable).map(m -> toDto(m)));
    }

    @Transactional
    public void markAsRead(UUID inquiryId, UUID userId) {
        messageRepository.markConversationAsRead(inquiryId, userId);
    }

    private MessageDto toDto(Message m) {
        return MessageDto.builder()
                .id(m.getId())
                .inquiryId(m.getInquiry().getId())
                .senderId(m.getSender().getId())
                .senderName(m.getSender().getFullName())
                .content(m.getContent())
                .read(m.isRead())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
