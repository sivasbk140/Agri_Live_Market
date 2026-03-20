package com.agrilive.marketplace.modules.messaging;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {

    Page<Message> findByInquiryIdOrderByCreatedAtAsc(UUID inquiryId, Pageable pageable);

    @Modifying
    @Query("UPDATE Message m SET m.read = true WHERE m.inquiry.id = :inquiryId AND m.sender.id != :userId")
    void markConversationAsRead(UUID inquiryId, UUID userId);

    long countByInquiryIdAndReadFalseAndSenderIdNot(UUID inquiryId, UUID senderId);
}
