package com.agrilive.marketplace.modules.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface OtpRepository extends JpaRepository<OtpVerification, UUID> {

    @Query("SELECT o FROM OtpVerification o WHERE o.email = :email AND o.purpose = :purpose " +
           "AND o.used = false ORDER BY o.createdAt DESC LIMIT 1")
    Optional<OtpVerification> findLatestUnused(String email, OtpVerification.OtpPurpose purpose);

    @Modifying
    @Query("UPDATE OtpVerification o SET o.used = true WHERE o.email = :email AND o.purpose = :purpose")
    void invalidateAll(String email, OtpVerification.OtpPurpose purpose);
}
